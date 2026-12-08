import fs from "fs";
import path from "path";

const FILE_PATH = path.join(process.cwd(), "src", "data", "room-type-images.json");

export function getRoomTypeImages(): Record<string, string> {
  try {
    if (fs.existsSync(FILE_PATH)) {
      return JSON.parse(fs.readFileSync(FILE_PATH, "utf-8"));
    }
  } catch (err) {
    console.error("Error reading room-type-images.json:", err);
  }
  return {};
}

export function setRoomTypeImage(key: string, imageUrl: string) {
  try {
    const current = getRoomTypeImages();
    if (imageUrl) current[key] = imageUrl;
    else delete current[key];
    const dir = path.dirname(FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(FILE_PATH, JSON.stringify(current, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving room-type-images.json:", err);
  }
}
