/* ==========================================================================
   URMS — Plastics Grade Catalog Data (Excel / CSV friendly)
   ==========================================================================

   HOW TO ADD, EDIT, OR REMOVE GRADES:
   1. Edit the CSV lines inside window.URMS_PLASTICS_CSV below.
      Columns (7 total, comma-separated or tab-separated from Excel):
        Polymer, Grade, Producer, Origin, MFI, Application, TDS

   2. Examples:
      - Add a grade: copy any line and change the values.
      - Remove a grade: delete that line.
      - Fill in Origin & MFI:
          PP homopolymer, 2080, Yungsox, Taiwan, 10, Film, FPC-2080.pdf
      - Attach a watermarked TDS PDF:
          Put the PDF file inside the /tds/ folder (e.g. tds/FPC-2080.pdf),
          then write either "FPC-2080.pdf" or "tds/FPC-2080.pdf" in the TDS column.
          Leave the TDS column blank if no PDF is uploaded yet — the button will
          automatically link to the Request TDS contact form instead.

   3. If a value contains a comma (e.g. "Blow moulding, large containers"),
      wrap it in double quotes. Blank Origin / MFI cells show as "—" on the site.

   4. All counts, Polymer/Producer/Origin dropdowns, Application filters, search,
      Card View, Comparison, and RFQ links update automatically from this list.
   ========================================================================== */

window.URMS_PLASTICS_CSV = `
Polymer, Grade, Producer, Origin, MFI, Application, TDS
PP homopolymer, T03, Sinopec, China, 3, Yarn, Sinopec-PP-T03.pdf
PP homopolymer, L5E89, Hengli, China, 3, Yarn, Hengli-PP-L5E89.pdf
PP homopolymer, L5E89, Shenhua, China, 3, Yarn, Shenhua-PP-L5E89.pdf
PP homopolymer, HP550J, Jinneng, China, 3, Yarn, Jinneng-PP-HP550J.pdf
PP homopolymer, Y40, Sinopec, China, 40, Non-woven, Sinopec-PP-Y40.pdf
PP homopolymer, Y40, Oriental, China, 40, Non-woven, Oriental-PP-Y40.pdf
PP homopolymer, Y40L, Dongguan Grand (DGR), China, 40, Non-woven, DGR-PP-Y40L.pdf
PP homopolymer, 1080, Yungsox, Taiwan, 10, Injection moulding, FPC-Yungsox-1080.pdf
PP homopolymer, HP500N, ZPC, China, 12, Injection moulding, ZPC-PP-HP500N.pdf
PP homopolymer, HP500N, Sinopec, China, 12, Injection moulding, Sinopec-PP-HP500N.pdf
PP homopolymer, HP500N, Jinneng, China, 12, Injection moulding, Jinneng-PP-HP500N.pdf
PP homopolymer, F1611, Tairipro, Taiwan, 10.5, Film, FCFC-Tairipro-F1611.pdf
PP homopolymer, 2080, Yungsox, Taiwan, 10, Film, FPC-Yungsox-2080.pdf
PP homopolymer, GF10S, Dongguan Grand (DGR), China, 10, Film, DGR-PP-GF10S.pdf
PP impact copolymer, K8009, Tairipro, Taiwan, 9, Injection moulding, FCFC-Tairipro-K8009.pdf
PP impact copolymer, K8009, ZPC, China, 9, Injection moulding, ZPC-PPCP-K8009.pdf
PP impact copolymer, K9928H, ZPC, China, 30, Injection moulding, ZPC-PPCP-K9928H.pdf
PP random copolymer, K4515, Tairipro, Taiwan, 18, Injection moulding, FCFC-Tairipro-K4515.pdf
PP random copolymer, K4535, Tairipro, Taiwan, 35, Injection moulding, FCFC-Tairipro-K4535.pdf
PP random copolymer, K4715, Tairipro, Taiwan, 18, Injection moulding, FCFC-Tairipro-K4715.pdf
PP random copolymer, K4520, Tairipro, Taiwan, 18, Injection moulding (Medical), FCFC-Tairipro-K4520.pdf
HDPE, TR-144, Marlex, USA, 0.18, Film, Marlex-HDPE-TR144.pdf
HDPE, 9001, Taisox, Taiwan, 0.05, Film, FPC-Taisox-9001.pdf
HDPE, F6095, BASF, China, 10, Film, BASF-HDPE-F6095.pdf
HDPE, 5502BN, Marlex, USA, 0.35, Blow moulding, Marlex-HDPE-5502BN.pdf
HDPE, 8003, Taisox, Taiwan, 0.25, Blow moulding, FPC-Taisox-8003.pdf
HDPE, 7001, Taisox, Taiwan, 9.0, Blow moulding, FPC-Taisox-7001.pdf
HDPE, BML 50100, BASF, China, 9, Blow moulding, BASF-HDPE-BML50100.pdf
HDPE, 50100, Marlex, USA, 12, Blow moulding, Marlex-HDPE-50100.pdf
HDPE, 7301U, Taisox, Taiwan, 6, Blow moulding, FPC-Taisox-7301U.pdf
HDPE, 7501, Taisox, Taiwan, 3, Blow moulding, FPC-Taisox-7501.pdf
HDPE, GF7750M2, Hengli, China, 1, Yarn, Hengli-HDPE-GF7750M2.pdf
HDPE, HL5000S, Hengli, China, 1, Yarn, Hengli-HDPE-HL5000S.pdf
HDPE, GF7750M2, Sinopec, China, 1, Yarn, Sinopec-HDPE-GF7750M2.pdf
HDPE, 8010, Taisox, Taiwan, 1, Yarn, FPC-Taisox-8010.pdf
HDPE, 8040C, Taisox, Taiwan, 4, Injection moulding, FPC-Taisox-8040C.pdf
HDPE, M80063S, SABIC, Saudi Arabia, 8, Injection moulding, SABIC-HDPE-M80063S.pdf
HDPE, 8001, Taisox, Taiwan, 0.23, Pipe, FPC-Taisox-8001.pdf
HDPE, 8001BL, Taisox, Taiwan, 0.23, Pipe, FPC-Taisox-8001BL.pdf
HDPE, 23050, ZPC, China, 0.23, Pipe, ZPC-HDPE-23050.pdf
LDPE, 4025AS, Tasnee, Saudi Arabia, 4, Film, Tasnee-LDPE-4025AS.pdf
LDPE, 1925AS, Tasnee, Saudi Arabia, 1.9, Film, Tasnee-LDPE-1925AS.pdf
LDPE, 0725N, Tasnee, Saudi Arabia, 0.75, Film, Tasnee-LDPE-0725N.pdf
LDPE, 6323F, Taisox, Taiwan, 2.5, Film, FPC-Taisox-6323F.pdf
LDPE, 6534F, Taisox, Taiwan, 5.0, Film, FPC-Taisox-6534F.pdf
LDPE, HP4024WN, SABIC, Saudi Arabia, 4, Film, SABIC-LDPE-HP4024WN.pdf
LDPE, HP2025JN, SABIC, Saudi Arabia, 2, Film, SABIC-LDPE-HP2025JN.pdf
LDPE, HP2023JN, SABIC, Saudi Arabia, 2, Film, SABIC-LDPE-HP2023JN.pdf
LDPE, 2022.AC, Exxon, USA, 2, Film,
LDPE, 6520G, Taisox, Taiwan, 7.5, Lamination, FPC-Taisox-6520G.pdf
LLDPE, 3220, Taisox, Taiwan, 2, Film, FPC-Taisox-3220.pdf
LLDPE, 3224, Taisox, Taiwan, 2, Film, FPC-Taisox-3224.pdf
LLDPE, 3470, Taisox, Taiwan, 20, Injection moulding, FPC-Taisox-3470.pdf
LLDPE, 3490, Taisox, Taiwan, 50, Injection moulding, FPC-Taisox-3490.pdf
LLDPE, 3840U, Taisox, Taiwan, 5, Rotomoulding, FPC-Taisox-3840U.pdf
EVA, 7350M, Taisox, Taiwan, 18%, Foam, FPC-Taisox-7350M.pdf
EVA, 7470M, Taisox, Taiwan, 26%, Foam & hot-melt, FPC-Taisox-7470M.pdf
EVA, 7760S, Taisox, Taiwan, 28%, Foam & hot-melt, FPC-Taisox-7760S.pdf
ABS, ZA0211, ZPC, China, 20, Injection moulding, ZPC-ABS-ZA0211.pdf
ABS, ZA0210, ZPC, China, 20, Injection moulding, ZPC-ABS-ZA0210.pdf
GPPS, GON525, GON, China, 8, Injection moulding, GON-GPPS-GON525.pdf
GPPS, GP5250, Tairirex, Taiwan, 6.7, Injection moulding, FCFC-Tairirex-GP5250.pdf
HIPS, GON825, GON, China, 6, Injection moulding, GON-HIPS-GON825.pdf
HIPS, HP8250, Tairirex, Taiwan, 5, Injection moulding, FCFC-Tairirex-HP8250.pdf
PC, G1010, ZPC, China, 10, Injection moulding, ZPC-PC-G1010.pdf
PC, G2010, ZPC, China, 20, Injection moulding, ZPC-PC-G2010.pdf
`;
