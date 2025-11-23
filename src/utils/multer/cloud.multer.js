import multer from "multer";



export const fileValidators = {
    image: ["image/png", "image/jpg", "image/jpeg", "image/gif"],
    video: ["video/mp4", "video/mkv", "video/avi"],
    audio: ["audio/mpeg", "audio/wav"],
    pdf: ["application/pdf"],
    document: ["application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
}

export function cloudFileUpload({ fileValidation = [] } = {}) {


    const storage = multer.diskStorage({})

    const fileFilter = function (req, file, callback) {
        // console.log({Mfile:file});
        if (!fileValidation.includes(file.mimetype)) {
            return callback(new Error("invalid file type", { cause: 400 }), false);
        }
        callback(null, true);
    }
    return multer({ dist: "temp", fileFilter,storage })//5mb
}