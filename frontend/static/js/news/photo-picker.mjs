const Direction = {Previous: -1, Next: 1};


export class NewsPhotoPicker {
    constructor({element, registry}) {
        this.element = element;
        this.registry = registry;
        this.images = [];
        this.libraryButtons = new Map();
        this.selected = element.querySelector('[name="selected-images"]');
        this.library = element.querySelector('[name="library-images"]');
        this.selectedEmpty = element.querySelector('[name="selected-empty"]');
        this.libraryEmpty = element.querySelector('[name="library-empty"]');
    }

    setImages(images) {
        this.images = [...images];
        this.renderSelected();
    }

    setLibrary(images) {
        this.library.replaceChildren();
        this.libraryButtons.clear();
        this.libraryEmpty.classList.toggle('hidden', images === null || images.length !== 0);
        for (const image of images ?? []) {
            const button = this.registry.getTemplate('news-library-image-template');
            button.querySelector('img').src = image.url;
            button.querySelector('span').textContent = image.name;
            button.setAttribute('aria-label', `Выбрать фотографию: ${image.name}`);
            button.onclick = () => this.toggleImage(image);
            this.libraryButtons.set(image.id, button);
            this.library.appendChild(button);
        }
        this.updateSelection();
    }

    toggleImage(image) {
        if (this.images.some(item => item.id === image.id))
            this.images = this.images.filter(item => item.id !== image.id);
        else
            this.images.push(image);

        this.renderSelected();
    }

    moveImage(id, direction) {
        const index = this.images.findIndex(image => image.id === id);
        const next = index + direction;
        if (index >= 0 && next >= 0 && next < this.images.length) {
            [this.images[index], this.images[next]] = [this.images[next], this.images[index]];
            this.renderSelected();
            this.selected.children[next].querySelector('[name="remove"]').focus();
        }
    }

    renderSelected() {
        this.selected.replaceChildren();
        this.selectedEmpty.classList.toggle('hidden', this.images.length > 0);
        this.images.forEach((image, index) => {
            const item = this.registry.getTemplate('news-selected-image-template');
            item.querySelector('img').src = image.url;
            item.querySelector('[name="position"]').textContent = `Фото ${index + 1}`;
            const previous = item.querySelector('[name="previous"]');
            const next = item.querySelector('[name="next"]');
            previous.disabled = index === 0;
            next.disabled = index === this.images.length - 1;
            previous.onclick = () => this.moveImage(image.id, Direction.Previous);
            next.onclick = () => this.moveImage(image.id, Direction.Next);
            item.querySelector('[name="remove"]').onclick = () => {
                this.toggleImage(image);
                this.libraryButtons.get(image.id)?.focus();
            };
            this.selected.appendChild(item);
        });
        this.updateSelection();
    }

    updateSelection() {
        const ids = new Set(this.images.map(image => image.id));
        for (const [id, button] of this.libraryButtons)
            button.setAttribute('aria-pressed', String(ids.has(id)));
    }
}
