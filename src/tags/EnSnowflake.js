export class EnSnowflake extends HTMLElement {
    constructor() {
        super();
        this.createSnowflake = this.createSnowflake.bind(this);
    }
    connectedCallback() {
        this.interval = setInterval(this.createSnowflake, 100);
    }
    disconnectedCallback() {
        clearInterval(this.interval);
    }
    createSnowflake() {
        const snowflake = document.createElement("div");
        const wid =  parseInt(this.parentElement.offsetWidth + "px");
        snowflake.classList.add("snowflake");
        snowflake.style.left = (Math.random() * wid) + "px";
        snowflake.style.animationDuration = (Math.random() * 3 + 2) + "s";
        snowflake.innerText = "❄️";
        this.parentElement.appendChild(snowflake);
        snowflake.addEventListener("animationend", () => {//maybe change later to remove listener it may increas efficiency
            snowflake.remove();//later maybe not remove but loop animation so we can control quantity of snopwflakes
        });
    }
}
customElements.define('en-snowflake', EnSnowflake);
