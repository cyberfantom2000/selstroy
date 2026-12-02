import { NewsList } from '../list.mjs';
import { NewsItemAdmin } from './item.mjs';


export class NewsListAdmin extends NewsList {
    createItem() {
        return new NewsItemAdmin({registry: this.registry, bus: this.bus});
    }
}
