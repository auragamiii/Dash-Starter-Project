import { observable } from "mobx";
import { NodeStore } from "./NodeStore";

/**
 * Image Nodes display an image. 
 * Extends NodeStore.
 */
export class ImageNodeStore extends NodeStore {

    constructor(initializer: Partial<ImageNodeStore>) {
        super();
        Object.assign(this, initializer);
    }

    @observable
    public title: string = "";

    @observable
    public url: string | undefined; //url of the displayed image
}