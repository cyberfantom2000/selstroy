import { FormModal } from './form-modal.mjs';
import { ModalEvents } from '../core/events.mjs';


export class ApartmentFloorModal extends FormModal {
    constructor({registry, bus}) {
        super({element: registry.get('apartment-floor-modal'), bus});
        bus.on(ModalEvents.ApartmentFloor.Open, payload => this.open(payload));
        this.submitClicked = data => bus.emit(ModalEvents.ApartmentFloor.Confirmed, data);
    }

    update(data) {
        for (const name of ['number', 'floor', 'cost'])
            this.inputs[name].value = data[name] ?? '';

        this.inputs.floor.max = data.totalFloors ?? Number.MAX_SAFE_INTEGER;
        this.element.querySelector('[name="layout-context"]').textContent = data.layoutTitle ?? '';
    }

    data() {
        const data = {
            apartmentId: this.payload.data.apartmentId,
            floor: this.inputs.floor.valueAsNumber,
            number: this.inputs.number.valueAsNumber,
            cost: this.inputs.cost.valueAsNumber,
        };
        if (this.payload.data.id)
            data.id = this.payload.data.id;

        return data;
    }
}
