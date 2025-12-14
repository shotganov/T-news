import { profileService } from '../services/profile.service.js';

class ProfilePage {
  constructor() {
    this.initElements();
    this.bindEvents();
    this.userId = this.getUserId();
    this.setUserData(this.userId);
    console.log(this.userId, 'id пользователя');
  }

  initElements() {
    this.fileInput = document.getElementById('fileInput');
    this.changeImgBtn = document.querySelector('.change-img');
    this.editNameBtn = document.querySelector('.edit-name');
    this.editDescriptionBtn = document.querySelector('.edit-description');
    this.subscriptionBtn = document.querySelector('.subscription');
    this.postSendBtn = document.querySelector('.post-send');

    this.profileImage = document.getElementById('profileImage');
    this.userName = document.querySelector('.name');
    this.userDescription = document.querySelector('.user-description-text');
  }

  bindEvents() {
    this.changeImgBtn.addEventListener('click', () => {
      this.fileInput.click();
    });
    
    this.fileInput.addEventListener('change', (event) => {
      this.handleFileSelect(event);
    });
  }

  async setUserData(userId) {
    const data = await profileService.getUserData(userId);

    this.profileImage.src = `http://localhost:3000/public/${data.avatar}`;
    this.userName.textContent = data.username;
    this.userDescription.textContent = data.bio;
  }

  getUserId() {
    return profileService.getUserId();
  }


  handleFileSelect(event) {
    const file = event.target.files[0];
    
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      alert('Пожалуйста, выберите изображение (JPG, PNG, GIF)');
      return;
    }
    
   
    this.showPreview(file);
    
  }

  showPreview(file) {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      this.profileImage.src = e.target.result;
      console.log('Изображение загружено:', file.name);
    };
    
    reader.onerror = () => {
      alert('Ошибка при чтении файла');
    };
    
    reader.readAsDataURL(file);
  }

  showError(message) {

    const oldError = document.querySelector('.error-message');
    if (oldError) {
      oldError.remove();
    }


    const errorElement = document.createElement('div');
    errorElement.className = 'error-message';
    errorElement.textContent = message;
    errorElement.style.color = 'red';
    errorElement.style.marginTop = '5px';
    errorElement.style.textAlign = 'center';

 
    const buttonsContainer = document.querySelector('.form-container');
    buttonsContainer.appendChild(errorElement);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new ProfilePage();
});