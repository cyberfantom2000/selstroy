import { ImageListPicker } from '../components/image-list-picker.mjs';


const Direction = {Previous: -1, Next: 1};


export class NewsPhotoPicker extends ImageListPicker {
    selectedTemplate() {
        return 'news-selected-image-template';
    }

    selectedItem(image, index) {
        const item = super.selectedItem(image, index);
        const previous = item.querySelector('[name="previous"]');
        const next = item.querySelector('[name="next"]');
        previous.disabled = index === 0;
        next.disabled = index === this.images.length - 1;
        previous.onclick = () => this.moveImage(image.id, Direction.Previous);
        next.onclick = () => this.moveImage(image.id, Direction.Next);
        return item;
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
}
