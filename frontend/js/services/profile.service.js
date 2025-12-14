class ProfileService {
  constructor() {
    this.baseUrl = 'http://localhost:3000/api'; 
  }

  async getUserData(id) {
    try {
      const response = await fetch(`${this.baseUrl}/users/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Ошибка авторизации');
      }

      const data = await response.json();
      
      console.log(data);
      return data;

    } catch (error) {
      console.error('Get user data error:', error);
      throw error;
    }
  }

  logout() {
    localStorage.removeItem('userId');
    window.location.href = '../../../frontend/html/main.html';
  }

  isAuthenticated() {
    return !!localStorage.getItem('userId');
  }

  getUserId() {
    const userId = localStorage.getItem('userId');
    return userId ? userId : null;
  }
}

export const profileService = new ProfileService();