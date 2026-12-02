import { FormModal } from './form-modal.mjs';
import { FilePicker } from '../components/file-picker.mjs';
import { ModalEvents, ApartmentEvents } from '../core/events.mjs';


export class ApartmentModal extends FormModal {
    constructor({registry, bus}) {
        super({element: registry.get('apartment-modal'), bus});
        this.pdf = new FilePicker({element: this.element.querySelector('[name="file-picker"]'), registry});
        bus.on(ModalEvents.Apartment.Open, payload => this.open(payload));
        bus.on(ApartmentEvents.Media, files => this.pdf.setFiles(files.filter(file => /^\.?pdf$/i.test(file.ext))));
        this.submitClicked = data => bus.emit(ModalEvents.Apartment.Confirmed, data);
    }

    update(data) {
        this.inputs.square.value = data.square ?? '';
        this.inputs.type.value = data.type ?? 0;
        this.inputs.totalFloors.value = data.totalFloors ?? '';
        this.inputs.slug.value = data.slug ?? '';
        this.inputs.isDraft.checked = data.isDraft ?? true;
        this.pdf.setFiles([]);
        this.pdf.setFile(data.pdfId ? {id: data.pdfId, url: data.pdfUrl} : null);
    }

    validateFields() {
        const slug = this.inputs.slug.value.trim();
        if (slug && (!/^[^\s/?#]+$/u.test(slug) || slug === '.' || slug === '..'))
            this.inputs.slug.setCustomValidity('Укажите часть адреса без пробелов, /, ? и #');
    }

    data() {
        const data = {
            projectId: this.payload.data.projectId,
            square: this.inputs.square.valueAsNumber,
            type: Number(this.inputs.type.value),
            totalFloors: this.inputs.totalFloors.valueAsNumber,
            slug: this.inputs.slug.value.trim(),
            isDraft: this.inputs.isDraft.checked,
            pdfId: this.pdf.data()?.id ?? null,
        };
        if (this.payload.data.id)
            data.id = this.payload.data.id;

        return data;
    }
}
