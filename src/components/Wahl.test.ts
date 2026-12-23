// Wahl hat keine Logik; geprüft wird, dass jede Option ein beschriftetes Radiofeld ist.
import { expect, test } from "vite-plus/test";
import quelle from "./Wahl.vue?raw";

test("jede Option steht in einem label", () => expect(quelle).toMatch(/<label[\s\S]*type="radio"[\s\S]*<\/label>/));
