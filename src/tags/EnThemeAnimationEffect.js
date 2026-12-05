import {EnSnowflake} from "./EnSnowflake.js";

export class EnThemeAnimationEffect extends HTMLElement {
    constructor() {
        super();
        this.style.position = "fixed";//for now, maybe later it will be changed
        this.style.top = "0px";
        this.style.left = "0px";
        this.style.width = "100vw";
        this.style.height = "100vh";
        this.style.zIndex = "-1";
        this.innerHTML = "<en-snowflake></en-snowflake>"
    }
    connectedCallback() {

    }
    disconnectedCallback() {

    }
}
customElements.define('en-theme-animation-effect', EnThemeAnimationEffect);