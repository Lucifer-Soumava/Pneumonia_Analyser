import os 
import numpy as np 
import tensorflow as tf 
from tensorflow.keras.preprocessing import image
from PIL import Image

os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'


IMAGE_PATH = r"C:\Users\Administrator\Desktop\Pneumonia Analyzer\Negative.jpeg"
MODEL_PATH = r"C:\Users\Administrator\Desktop\Pneumonia Analyzer\chest_xray_model.h5"


#load of the model : 

model = tf.keras.models.load_model(MODEL_PATH)

print("Model loaded Successfully!")

#function to load image  :


def run_prediction(target_image) :

    # If it's a string, check the path
    if isinstance(target_image, str):
        if not os.path.exists(target_image):
            print("Image path does not exist")
            return None

        img = image.load_img(target_image, target_size=(224,224), color_mode="rgb")

    else:
        # Streamlit UploadedFile
        img = Image.open(target_image).convert('RGB')
        img = img.resize((224,224))

    img_array = image.img_to_array(img)
    img_array = np.expand_dims(img_array , axis = 0)
    img_array = img_array / 255.0
    print("Running Model!")

    raw_prediction = model.predict(img_array , verbose = 0)[0][0]
    print("---------- Final Results ----------")

    if raw_prediction > 0.5 :
        diagonisis = "Pnuemonia Detected !"
        confidence = raw_prediction * 100
        # print(f"Confidence Level : {confident:.2f}%")
    else :
        diagonisis = "Pnumonia Negative!"
        confidence = (1 - raw_prediction) * 100
        # print(f"Confidence Level : {confident:.2f}%")

    return diagonisis, confidence

if __name__ == "__main__":
    print(run_prediction(IMAGE_PATH))