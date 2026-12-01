// paleta.ts — caixa de blocos do computador (vertical) com largura limitada. Blocos compridos
// (ex.: "local d = escanear direção dir abertura 20") deixavam a caixa tão larga que sobrava pouco
// espaço para programar. A caixa fica estreita e, com o mouse em cima, abre por cima da área de
// programação (sem empurrar os blocos do aluno); ao tirar o mouse, volta a ficar estreita.
import * as Blockly from "blockly/core";

/** Largura máxima da caixa fechada (em pixels da tela). */
export const LARGURA_PALETA = 250;

export class PaletaCompacta extends Blockly.VerticalFlyout {
  private larguraTotal = 0;
  private aberta = false;
  private ligada = false;

  override createDom(tagName: string | Blockly.utils.Svg<SVGSVGElement> | Blockly.utils.Svg<SVGGElement>): SVGElement {
    const dom = super.createDom(tagName as any);
    if (!this.ligada) {
      this.ligada = true;
      dom.addEventListener("pointerenter", (e) => { if ((e as PointerEvent).pointerType === "mouse") this.expandir(true); });
      dom.addEventListener("pointerleave", () => this.expandir(false));
    }
    return dom;
  }

  override init(alvo: Blockly.WorkspaceSvg) {
    super.init(alvo);
    // ao arrastar um bloco para fora, a caixa fecha na hora (senão soltar em cima dela apagaria o bloco)
    alvo.addChangeListener((e: any) => { if (e.type === Blockly.Events.BLOCK_DRAG && e.isStart) this.expandir(false); });
  }

  protected override reflowInternal_() {
    super.reflowInternal_();
    // o Blockly calcula a largura do bloco mais comprido; guardamos e limitamos
    const cheia = (this as any).width_ as number;
    if (cheia > LARGURA_PALETA) {
      this.larguraTotal = cheia;
      (this as any).width_ = LARGURA_PALETA;
      this.position();
      this.targetWorkspace.resizeContents();
      this.targetWorkspace.recordDragTargets();
    } else this.larguraTotal = cheia;
    if (this.aberta) this.expandir(true);
  }

  /** Abre a caixa por cima da área de programação (só o desenho; a medida usada pelo Blockly continua estreita). */
  private expandir(abrir: boolean) {
    this.aberta = abrir;
    if (!this.isVisible() || this.larguraTotal <= this.getWidth()) return;
    const w = abrir ? this.larguraTotal : this.getWidth();
    const raio = (this as any).CORNER_RADIUS as number;
    (this as any).setBackgroundPath(w - 2 * raio, this.getHeight() - raio);
    this.positionAt_(w, this.getHeight(), this.getX(), this.getY());
    this.svgGroup_?.classList.toggle("paleta-aberta", abrir);
    // a área onde soltar apaga o bloco acompanha o tamanho que a caixa tem agora
    this.targetWorkspace.recordDragTargets();
  }
}
