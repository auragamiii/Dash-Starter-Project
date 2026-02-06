import { observable } from "mobx";
import { NodeStore } from "./NodeStore";

/**
 * WebsiteNodeStores display an embedded, interactive webpage.
 * Extends NodeStore.
 */
export class WebsiteNodeStore extends NodeStore {

    constructor(initializer: Partial<WebsiteNodeStore>) {
        super();
        Object.assign(this, initializer);
    }

    @observable
    public title: string = "";

    @observable
    public url: string | undefined; //url of the embedded website
}