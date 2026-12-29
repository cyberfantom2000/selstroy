import { ImageLibrary } from './image-library.mjs';
import { ModalEvents } from '../core/events.mjs';


export class ImagePicker {
    constructor({element, registry, bus}) {
        this.image = null;
        this.selected = element.querySelector('[name="selected-image"]');
        this.preview = this.selected.querySelector('img');
        this.error = element.querySelector('[name="image-error"]');
        this.selected.querySelector('[name="preview-button"]').onclick = () => {
            bus.emit(ModalEvents.ImageGallery.Open, this.image.url, {navigable: false});
        };

        this.library = new ImageLibrary({element: element.querySelector('[name="image-library"]'), registry});
        this.library.onselect = image => this.setImage(image);
        this.selected.querySelector('[name="remove"]').onclick = () => {
            const id = this.image.id;
            this.setImage(null);
            this.library.focus(id);
        };
    }

    setImage(image) {
        this.image = image;

        this.selected.classList.toggle('hidden', image === null);
        if (image)
            this.preview.src = image.url;
        else
            this.preview.removeAttribute('src');

        this.library.select(image ? [image.id] : []);
        this.resetValidation();
    }

    setLibrary(images) {
        this.library.setImages(images);
        this.library.select(this.image ? [this.image.id] : []);
    }

    data() {
        return this.image;
    }

    validate() {
        const valid = this.image !== null;
        this.error.classList.toggle('hidden', valid);
        return valid;
    }

    resetValidation() {
        this.error.classList.add('hidden');
    }
}
