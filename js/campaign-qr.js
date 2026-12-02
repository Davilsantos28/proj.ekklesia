import {safeQrSource} from './community-model.js';

export function mountCampaignQr(form) {
  const input = form.querySelector('#record-qrCode');
  if (!input) return;
  const fileInput = form.querySelector('#campaign-qr-file');
  const image = form.querySelector('#campaign-qr-preview');
  const message = form.querySelector('#campaign-qr-message');
  const submit = form.querySelector('[type="submit"]');
  let revision = 0;
  const preview = () => {
    const source = safeQrSource(input.value);
    image.hidden = !source;
    if (source) image.src = source; else image.removeAttribute('src');
  };
  image.onerror = () => { image.hidden = true; message.textContent = 'Não foi possível exibir esta imagem. Escolha outro arquivo.'; };
  form.querySelector('#remove-campaign-qr').onclick = () => {
    revision++; input.value = ''; fileInput.value = ''; submit.disabled = false;
    message.textContent = 'QR Code removido. Salve a campanha para confirmar.'; preview();
  };
  fileInput.onchange = async () => {
    const file = fileInput.files[0];
    if (!file) return;
    const current = ++revision;
    submit.disabled = true;
    try {
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 240 * 1024) {
        throw new Error('Escolha uma imagem PNG, JPG ou WebP com até 240 KB.');
      }
      const bitmap = await createImageBitmap(file);
      bitmap.close();
      const value = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Não foi possível ler o arquivo.'));
        reader.readAsDataURL(file);
      });
      if (!safeQrSource(value)) throw new Error('Imagem inválida.');
      if (current !== revision) return;
      input.value = value; preview();
      message.textContent = 'Imagem pronta. Confira a prévia e salve a campanha.';
    } catch (error) {
      if (current === revision) message.textContent = error.message || 'Não foi possível abrir a imagem.';
    } finally {
      if (current === revision) submit.disabled = false;
    }
  };
  preview();
}
