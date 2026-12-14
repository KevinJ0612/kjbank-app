import './style.css';
import { PrestamoController } from './controllers/PrestamoController.js';

document.addEventListener('DOMContentLoaded', () => {
  const appContainer = document.getElementById('app');
  const modalContainer = document.getElementById('modal-root');

  const controller = new PrestamoController(appContainer, modalContainer);
  controller.init();
});