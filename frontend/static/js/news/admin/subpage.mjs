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
        const createButton = this.pageContainer.querySelector('#create-news-button');
        createButton.onclick = () => this.bus.emit(NewsEvents.Request.Create);
        this.bus.on(NewsEvents.State, ({busy}) => {
            this.pageContainer.setAttribute('aria-busy', String(busy));
            createButton.disabled = busy;
            for (const button of this.pageContainer.querySelectorAll('[name="actions"] button'))
                button.disabled = busy;
        });
    }

    show() {
        super.show();
        this.bus.emit(NewsEvents.Request.Load);
    }
}
