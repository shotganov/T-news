class AuthService {
  constructor() {
    this.baseUrl = 'http://localhost:3000/api'; 
  }

  async login(username, password) {
    console.log(username, password);
    try {
      const response = await fetch(`${this.baseUrl}/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          "username" : username,
          "password": password
        })
      });

      if (!response.ok) {
        throw new Error('Ошибка авторизации');
      }

      const data = await response.json();
      
      console.log(data);
      if (data.userId) {
        localStorage.setItem('userId', JSON.stringify(data.userId));
      }

      return data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  logout() {
    localStorage.removeItem('userId');
    window.location.href = '../../../frontend/html/main.html';
  }

  isAuthenticated() {
    return !!localStorage.getItem('userasd');
  }

  getUserId() {
    const userId = localStorage.getItem('userId');
    return userId ? JSON.parse(user) : null;
  }
}

export const authService = new AuthService();