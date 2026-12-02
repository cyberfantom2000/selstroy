export class ImageLibrary {
    constructor({element, registry}) {
        this.registry = registry;
        this.buttons = new Map();
        this.container = element.querySelector('[name="library-images"]');
        this.empty = element.querySelector('[name="library-empty"]');
        this.onselect = null;
    }

    setImages(images) {
        this.container.replaceChildren();
        this.buttons.clear();
        this.empty.classList.toggle('hidden', images === null || images.length !== 0);

        for (const image of images ?? []) {
            const button = this.registry.getTemplate('image-library-item-template');
            button.querySelector('img').src = image.url;
            button.querySelector('span').textContent = image.name;
            button.setAttribute('aria-label', `Выбрать фотографию: ${image.name}`);
            button.onclick = () => this.onselect?.(image);
            this.buttons.set(image.id, button);
            this.container.appendChild(button);
        }
    }

    select(ids) {
        const selected = new Set(ids);
        for (const [id, button] of this.buttons)
            button.setAttribute('aria-pressed', String(selected.has(id)));
    }

    focus(id) {
        this.buttons.get(id)?.focus();
    }
}
