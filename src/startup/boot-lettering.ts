// Use the OS typeface instead of redistributing fixed lettering assets.
export class BootLettering {
  constructor(private host:HTMLElement, _keys:string[]) {}
  setText(text:string){ if(this.host.textContent !== text) this.host.textContent=text }
}
