import { Koi, KoiPlugin } from "koi-core";
import { KoiDigit } from "koi-digit";
import { KoiRange } from "./koi-typings";

@Koi.Reg("Random")
export class KoiRandom extends KoiPlugin {
    readonly name = "Koi.Plugin.Random";
    readonly version = "1.0.0";
    readonly description = "随机数插件";
    readonly author = "Koi Team | DoooReyn";

    override onAttach(): void {
        this._seed = this.generateRandomSeed();
    }

    override onDetach(): void {
        this._seed = "";
        this._rand = 0;
    }

    /** 随机种子 */
    private _seed!: string;

    /** 上个随机数 */
    private _rand: number = 0;

    /**
     * 生成随机种子字符串
     * @returns 包含数字和字母的随机字符串
     */
    public generateRandomSeed(): string {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        let result = "";
        for (let i = 0; i < 6; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    }

    /**
     * 将字符串转换为数字的哈希值
     * @param str 输入字符串
     * @returns 哈希值
     */
    private hashString(str: string): number {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = (hash << 5) - hash + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return Math.abs(hash);
    }

    /**
     * 设置随机数种子
     * @param seed 种子
     */
    public setSeed(seed: string) {
        this._seed = seed;
        this._rand = this.hashString(this._seed);
    }

    /**
     * 获取当前随机数种子
     * @returns
     */
    public getSeed(): string {
        return this._seed;
    }

    /**
     * 获取随机数(0~1之间)
     * @returns 随机数
     */
    public random() {
        this._rand = (this._rand * 9301 + 49297) % 233280;
        return this._rand / 233280;
    }

    /**
     * 获取随机数(-1~1之间)
     * @returns 随机数
     */
    public randomOp() {
        return this.random() * 2 - 1;
    }

    /**
     * 随机真假
     * @returns 真假
     */
    public randomIf() {
        return this.random() > 0.5;
    }

    /**
     * 随机 0 或 1
     * @returns 0 | 1
     */
    public random01() {
        return this.randomIf() ? 1 : 0;
    }

    /**
     * 在指定区间内随机数值
     * @param min 左区间
     * @param max 右区间
     * @returns 随机数
     */
    public randomRange(min: number, max: number) {
        return min + this.random() * (max - min);
    }

    /**
     * 随机整数
     * @param min 左区间
     * @param max 右区间
     * @param style 格式：左闭右开|左开右闭|左右全闭|左右全开
     * @returns 随机数
     */
    public randomInteger(min: number, max: number, style: KoiRange = KoiRange.L1R0) {
        const digit = Koi.Shared.use(KoiDigit);
        let v: number = min;
        switch (style) {
            case KoiRange.L1R0:
                v = digit.floor(this.randomRange(min, max));
                break;
            case KoiRange.L0R1:
                v = digit.ceil(this.randomRange(min, max));
                break;
            case KoiRange.L1R1:
                v = digit.floor(this.randomRange(min, max + 1));
                break;
            case KoiRange.L0R0:
                v = digit.floor(this.randomRange(min + 1, max));
                break;
        }
        return v;
    }

    /**
     * 随机一个圆内的点
     * @param x 圆心坐标 X
     * @param y 圆心坐标 Y
     * @param r 半径
     * @returns 随机数
     */
    public randomInCircle(x: number, y: number, r: number) {
        const rad = this.randomRange(0, Math.PI * 2);
        const r2 = this.randomRange(0, r);
        x += r2 * Math.cos(rad);
        y += r2 * Math.sin(rad);
        return { x, y };
    }

    /**
     * 随机一个圆上的点
     * @param x 圆心坐标 X
     * @param y 圆心坐标 Y
     * @param r 半径
     * @returns 随机数
     */
    public randomOnCircle(x: number, y: number, r: number) {
        const rad = this.randomRange(0, 2 * Math.PI);
        x += Math.cos(rad) * r;
        y += Math.sin(rad) * r;
        return { x, y };
    }

    /**
     * 随机一个圆弧内的点
     * @param x 圆心坐标 X
     * @param y 圆心坐标 Y
     * @param startRad 起始弧度
     * @param endRad 结束弧度
     * @param r 半径
     * @returns 随机数
     */
    public randomInRad(x: number, y: number, startRad: number, endRad: number, r: number) {
        const rad = this.randomRange(startRad, endRad);
        const r2 = this.randomRange(0, r);
        x += Math.cos(rad) * r2;
        y += Math.sin(rad) * r2;
        return { x, y };
    }

    /**
     * 随机一个圆弧上的点
     * @param x 圆心坐标 X
     * @param y 圆心坐标 Y
     * @param startRad 起始弧度
     * @param endRad 结束弧度
     * @param r 半径
     * @returns 随机数
     */
    public randomOnRad(x: number, y: number, startRad: number, endRad: number, r: number) {
        const rad = this.randomRange(startRad, endRad);
        x += Math.cos(rad) * r;
        y += Math.sin(rad) * r;
        return { x, y };
    }

    /**
     * 随机一个圆环内的点
     * @param x 圆心坐标 X
     * @param y 圆心坐标 Y
     * @param r1 内圆半径
     * @param r2 外圆半径
     * @returns 随机数
     */
    public randomInRing(x: number, y: number, r1: number, r2: number) {
        const rad = this.randomRange(0, 2 * Math.PI);
        const r = this.randomRange(r1, r2);
        x += Math.cos(rad) * r;
        y += Math.sin(rad) * r;
        return { x, y };
    }

    /**
     * 随机一个矩形内的点（不旋转）
     * @param x 左下角坐标 X
     * @param y 左下角坐标 Y
     * @param w 宽度
     * @param h 高度
     * @returns 随机数
     */
    public randomInRect(x: number, y: number, w: number, h: number) {
        x += this.randomRange(0, w);
        y += this.randomRange(0, h);
        return { x, y };
    }

    /**
     * 随机一个矩形上的点（不旋转）
     * @param x 左下角坐标 X
     * @param y 左下角坐标 Y
     * @param w 宽度
     * @param h 高度
     * @returns 随机数
     */
    public randomOnRect(x: number, y: number, w: number, h: number) {
        const edge = this.randomInteger(0, 4);
        switch (edge) {
            case 0:
                // 左边
                y += this.randomRange(0, h);
                break;
            case 1:
                // 上边
                x += this.randomRange(0, w);
                y += h;
                break;
            case 2:
                // 右边
                x += w;
                y += this.randomRange(0, h);
                break;
            case 3:
                // 下边
                x += this.randomRange(0, w);
                break;
        }
        return { x, y };
    }
}
