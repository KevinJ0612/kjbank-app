import './style.css';
import { PrestamoController } from './Controllers/PrestamoController.js';

document.addEventListener('DOMContentLoaded', () => {
  const appContainer = document.getElementById('app');
  const modalContainer = document.getElementById('modal-root');

  const controller = new PrestamoController(appContainer, modalContainer);
  controller.init();
});