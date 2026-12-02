import { AdminApartmentFloorsContainer } from '../../apartment/admin/floors-container.mjs';
import { apartmentTypeLabel } from '../../apartment/type.mjs';
import { ApartmentEvents } from '../../core/events.mjs';


export class AdminProjectUnitsContainer {
    constructor({element, registry, bus}) {
        this.element = element;
        this.registry = registry;
        this.bus = bus;
        this.items = new Map();
    }

    update(layouts) {
        const ids = new Set(layouts.map(layout => layout.id));
        for (const [id, item] of this.items) {
            if (!ids.has(id)) {
                item.element.remove();
                this.items.delete(id);
            }
        }

        for (const layout of layouts) {
            if (!this.items.has(layout.id)) {
                const element = this.registry.getTemplate('project-units-template');
                const floors = new AdminApartmentFloorsContainer({element, registry: this.registry});
                this.items.set(layout.id, {element, floors});
                this.element.appendChild(element);
            }
            const item = this.items.get(layout.id);
            const title = `${apartmentTypeLabel(layout.type)} · ${layout.square} м² · ${layout.slug}`;
            const context = {
                apartmentId: layout.id,
                totalFloors: layout.totalFloors,
                layoutTitle: title,
            };
            item.element.querySelector('[name="layout-title"]').textContent = title;
            item.element.querySelector('[name="empty"]').classList.toggle('hidden', layout.floors.length > 0);
            item.floors.addClicked = () => this.bus.emit(ApartmentEvents.Request.Floor.Create, context);
            item.floors.itemEditClicked = data => this.bus.emit(ApartmentEvents.Request.Floor.Edit, {...context, ...data});
            item.floors.itemRemoveClicked = data => this.bus.emit(ApartmentEvents.Request.Floor.Remove, data);
            item.floors.update(layout.floors);
        }
    }
}
