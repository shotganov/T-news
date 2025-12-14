class RegisterService {
  constructor() {
    this.baseUrl = 'http://localhost:3000/api'; 
  }

  async register(username, password) {
    console.log(username, password);
    try {
      const response = await fetch(`${this.baseUrl}/users`, {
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
        throw new Error('Ошибка регистрации');
      }

      const data = await response.json();
      
      console.log(data);
      if (data.userId) {
        localStorage.setItem('userId', JSON.stringify(data.userId));
      }

      return data;
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    }
  }

  isAuthenticated() {
    return !!localStorage.getItem('userId');
  }

}

export const registerService = new RegisterService();