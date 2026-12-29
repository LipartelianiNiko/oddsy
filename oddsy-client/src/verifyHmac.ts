import CryptoJS from "crypto-js";
import type { MoveResponse } from "./types/game";

export function verifyHmac(result: MoveResponse,previousHmac: string): boolean {
    const key = CryptoJS.enc.Base64.parse(result.key);
    const message = `${result.computerMove.id}:${result.nonce}`;

    const calculatedHmac = CryptoJS.HmacSHA256(message, key).toString().toUpperCase();

    return calculatedHmac === previousHmac.toUpperCase();
}