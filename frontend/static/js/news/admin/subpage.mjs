import { Page } from '../../pages/page.mjs';
import { NewsListAdmin } from './list.mjs';
import { NewsEvents } from '../../core/events.mjs';


export class AdminNewsSubpage extends Page {
    constructor({registry, bus}) {
        super({pageContainer: registry.get('news-subpage')});
        this.bus = bus;
        this.list = new NewsListAdmin({
            element: this.pageContainer,
            registry: registry,
            bus: bus,
        });
        this.pageContainer.querySelector('[name="create-button"]').onclick = () => this.bus.emit(NewsEvents.Request.Create);
    }

    show() {
        super.show();
        this.bus.emit(NewsEvents.Request.Load);
    }
}
