/**
 * ThingsboardService - Handles direct calls to ThingsBoard REST API
 */
export const ThingsboardService = {
  /**
   * Checks whether a JWT token is expired or close to expiring (10s buffer)
   */
  isTokenExpired(token) {
    if (!token) return true;
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      const payload = JSON.parse(jsonPayload);
      // exp is in seconds, Date.now() in ms
      return payload.exp * 1000 < Date.now() + 10000;
    } catch (e) {
      return true;
    }
  },

  /**
   * Log in to ThingsBoard using email and password to retrieve a JWT Token
   */
  async login(host, username, password) {
    const cleanHost = host.replace(/\/$/, ''); // Remove trailing slash
    const response = await fetch(`${cleanHost}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || `Login failed with status ${response.status}`);
    }

    const data = await response.json();
    return data.token; // Return the JWT access token
  },

  /**
   * Fetch latest telemetry values from ThingsBoard device
   */
  async fetchTelemetry({ host, deviceId, authType, apiKey, username, password, token, onTokenRefresh }) {
    const cleanHost = host.replace(/\/$/, '');
    let activeToken = token;
    let authHeader = '';

    if (authType === 'apikey') {
      if (!apiKey) throw new Error('API Key is required');
      authHeader = `ApiKey ${apiKey}`;
    } else if (authType === 'credentials') {
      if (!username || !password) throw new Error('Username and Password are required');
      
      // Check if we need to authenticate
      if (!activeToken || this.isTokenExpired(activeToken)) {
        try {
          activeToken = await this.login(cleanHost, username, password);
          if (onTokenRefresh) {
            onTokenRefresh(activeToken); // Cache token in parent state/localStorage
          }
        } catch (e) {
          throw new Error(`Authentication failed: ${e.message}`);
        }
      }
      authHeader = `Bearer ${activeToken}`;
    } else if (authType === 'token') {
      if (!token) throw new Error('Token is required');
      authHeader = `Bearer ${token}`;
    } else {
      throw new Error(`Unsupported authentication type: ${authType}`);
    }

    const url = `${cleanHost}/api/plugins/telemetry/DEVICE/${deviceId}/values/timeseries`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-Authorization': authHeader,
      },
    });

    // Handle token expiration/revocation edge case
    if (response.status === 401 && authType === 'credentials') {
      try {
        activeToken = await this.login(cleanHost, username, password);
        if (onTokenRefresh) {
          onTokenRefresh(activeToken);
        }
        authHeader = `Bearer ${activeToken}`;
        
        const retryResponse = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'X-Authorization': authHeader,
          },
        });
        
        if (!retryResponse.ok) {
          throw new Error(`Failed to fetch after token refresh: ${retryResponse.statusText}`);
        }
        return await retryResponse.json();
      } catch (e) {
        throw new Error(`Session retry failed: ${e.message}`);
      }
    }

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Unauthorized. Please check your token or credentials.');
      }
      if (response.status === 404) {
        throw new Error('Device not found. Please verify the Device ID.');
      }
      throw new Error(`Server returned error: ${response.status} - ${response.statusText}`);
    }

    return await response.json();
  },

  /**
   * Tests the ThingsBoard connection and returns list of keys if successful
   */
  async testConnection({ host, deviceId, authType, apiKey, username, password, token }) {
    try {
      const data = await this.fetchTelemetry({
        host,
        deviceId,
        authType,
        apiKey,
        username,
        password,
        token,
      });
      return { success: true, keys: Object.keys(data) };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }
};
