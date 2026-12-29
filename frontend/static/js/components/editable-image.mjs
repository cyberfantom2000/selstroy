import { EditableFile } from "./editable-file.mjs";


export class EditableImage extends EditableFile {
    constructor(element) {
        super(element);

        this.image = element.querySelector('img');
        this.previewButton = element.querySelector('[name="preview-button"]');
        this.clicked = null;

        this.previewButton.onclick = () => this.clicked?.(this.data.url);
    }

    hide(hidden = true) {
        this.image.classList.toggle('hidden', hidden);
    }

    update(data) {
        super.update(data);
        this.previewButton.disabled = !this.data?.url;

        if (this.data) {
            this.image.src = this.data.url;
            this.image.title = this.data.category ?? '';
        } else {
            this.image.removeAttribute('src');
            this.image.title = '';
        }
    }
}
