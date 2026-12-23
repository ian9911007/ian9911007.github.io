# 官網單螢幕裝置模型來源

本資料夾是獨立的 3D 裝置交付；沒有修改或發布官網。

| 用途 | 授權原檔 | 作者與授權 | Apple 尺寸／螢幕 |
|---|---|---|---|
| Duo 既有基準 | [iPhone Duo 3D Model](https://sketchfab.com/3d-models/iphone-duo-3d-model-by-pikkme-studio-d2ca6bff92c141d1b1c5759b19d533e0) | PikkmeStudios / @stockpikkme，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 既有官網的 Duo rig，不變更。 |
| iPhone 15 Pro Max | [iPhone 15 Pro Max 3D Model for Blender](https://sketchfab.com/3d-models/iphone-15-pro-max-3d-model-for-blender-39f789497d934a8a853dc3dbdca13613) | PikkmeStudios / @stockpikkme，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)；31,028 三角面 | [Apple 技術規格](https://support.apple.com/en-us/111828)：76.7 × 159.9 × 8.25 mm，1290 × 2796 px（直向）。 |
| iPad Pro 13 吋（M4，銀色候選） | [Ipad pro 13in silver m4](https://sketchfab.com/3d-models/ipad-pro-13in-silver-m4-8a113340443e49d3b905ab9f0b45efd6) | polyman Studio / @Polyman_3D，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)；136,864 三角面 | [Apple 技術規格](https://support.apple.com/en-ie/119891)：215.5 × 281.6 × 5.1 mm，2064 × 2752 px（直向）。連接紀錄顯示實體為 iPad Pro 13 吋（M4），不是本機 M5 模擬器。 |

Sketchfab API 的 PikkmeStudios 作品查詢回傳全部十件，沒有 iPad。iPad 找同平台不同作者，不使用標示 Free Standard 且未核准模型檔供公開瀏覽器傳送的替代件。三個上述來源各自查過作品 metadata 的作者、模型 ID、isDownloadable 和 CC BY 4.0。使用者完成 Sketchfab 登入後，在公司 Safari 下載兩件 1K GLB 原始工作素材；保留於原下載位置（iCloud Drive「下載項目」）。已實際匯出、渲染並用 Three.js 測試交付檔。

## 匯入及驗收

1. Blender 以 `--background --factory-startup --disable-autoexec` 開來源檔。保留未修改原檔及 SHA-256，記錄貼圖權利，先確認本體厚度不含鏡頭突起，再與 Apple 尺寸對比。
2. 在本體原廠感材質保留的前提下，僅更換可見螢幕面的材質，命名 `CAPTURE_SCREEN`（與既有 Duo 的 `CAPTURE_INNER/OUTER` 對應），GLB 中確認恰有單一可替換材質面。校正畫面原點、UV、圓角與黑邊；不沿用作者示意桌布，不從截圖裁切機身，亦不使用生成 UI。
3. 分別取真正的同型號應用畫面。直向比為 iPhone 1290:2796、iPad 2064:2752；橫向旋轉整台設備，不拉伸貼圖。用測試象限與左右文字檢查翻轉，再用實際截圖確認無白邊、UV 滲出或遮住 UI。
4. 透過現有網站的 GLTFLoader 及輕柔拖曳旋轉，測左前、右前、背面與窄視窗，檢查旋轉中心、畫面裁切、螢幕用色與靜態回退。先單獨預覽通過，再交網站工作合併。不發布，不把獨立模型稱作 Apple 模型。
5. 未來公開展示需列出各作者、原作品連結、CC BY 4.0 連結及做過的修改，例如「調整比例及材質、替換螢幕貼圖並轉成 GLB」。文字須依實際處理步驟更新。

## 原下載檔 SHA-256（不重複放在交付資料夾）

- `iphone_15_pro_max_3d_model_for_blender.glb`: `69962207d71cdeb85a32ba11bbeb589fe5ff1f425c3349065f851b08902b2b81`
- `ipad_pro_13in_silver_m4.glb`: `248912721e6c2ce7def9285495968998f5d78878f36514e8764bc7bead07319e`

若要在 Blender 重製，將對應 SHA 的來源檔放到工作目錄的 `source/`，以 `Blender --background --factory-startup --disable-autoexec --python prepare-devices.py -- iphone` 或 `ipad` 重新匯出到 `ready/`。
