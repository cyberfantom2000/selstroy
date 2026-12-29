import { FormModal } from '../modals/form-modal.mjs';
import { NewsPhotoPicker } from './photo-picker.mjs';
import { NewsEvents, ModalEvents } from '../core/events.mjs';


export class NewsEditor extends FormModal {
    constructor({registry, bus}) {
        super({element: registry.get('news-editor'), bus});
        this.photos = new NewsPhotoPicker({element: this.element.querySelector('[name="photo-picker"]'), registry, bus});
        this.submitClicked = data => bus.emit(NewsEvents.Request.Save, data);

        bus.on(ModalEvents.News.Open, data => this.open({
            title: data?.id ? 'Редактировать новость' : 'Создать новость',
            data,
        }));
        bus.on(NewsEvents.Images, images => this.photos.setLibrary(images));
        bus.on(NewsEvents.Saved, () => this.hide());
        bus.on(NewsEvents.State, ({busy}) => this.setBusy(busy));
    }

    update(data) {
        this.inputs.title.value = data.title ?? '';
        this.inputs.text.value = data.text ?? '';
        this.inputs['is-draft'].checked = data.isDraft ?? true;
        this.photos.setImages(data.images ?? []);
        this.photos.setLibrary(null);
    }

    data() {
        const result = {
            title: this.inputs.title.value,
            text: this.inputs.text.value,
            isDraft: this.inputs['is-draft'].checked,
            images: this.photos.images,
        };
        if (this.payload.data?.id)
            result.id = this.payload.data.id;

        return result;
    }

    hide() {
        super.hide();
        this.photos.setImages([]);
        this.photos.setLibrary(null);
    }
}
