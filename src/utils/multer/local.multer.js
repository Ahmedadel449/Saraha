import multer from "multer";
import path from "path";
import fs from "fs";


export const fileValidators = {
    image: ["image/png", "image/jpg", "image/jpeg", "image/gif"],
    video: ["video/mp4", "video/mkv", "video/avi"],
    audio: ["audio/mpeg", "audio/wav"],
    pdf: ["application/pdf"],
    document: ["application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
}

export function localFileUpload({ customPath = "general", fileValidation = [] } = {}) {


    const storage = multer.diskStorage({
        destination: function (req, file, callback) {
            let basePath = `uploads/${customPath}`
            if (req.user?._id) {
                basePath += `/${req.user._id.toString()}`;
            }
            let fullPath = path.resolve(`./src/${basePath}`);

            console.log({ fullPath });

            if (!fs.existsSync(fullPath)) {
                console.log({ path: false });

                fs.mkdirSync(fullPath, { recursive: true });
            }
            callback(null, fullPath);
        },
        filename: function (req, file, callback) {
            let basePath = `uploads/${customPath}`
            if (req.user?._id) {
                basePath += `/${req.user._id.toString()}`;
            }

            const uniqueFileName = Date.now() + "_" + Math.floor(Math.random() * 100000) + "_" + file.originalname
            file.finalPath = `${basePath}/${uniqueFileName}`;
            callback(null, uniqueFileName);
        }
    })

    const fileFilter = function (req, file, callback) {
        // console.log({Mfile:file});
        if (!fileValidation.includes(file.mimetype)) {
            return callback(new Error("invalid file type", { cause: 400 }), false);
        }
        callback(null, true);
    }
    return multer({ dist: "temp", fileFilter, storage, limits: { fileSize: 5 * 1024 * 1024 } })//5mb
}