#training of the  CNN model for chest based data 
import os
import tensorflow as tf 
from tensorflow.keras import layers , models , optimizers 
from tensorflow.keras.preprocessing.image import ImageDataGenerator



#hide of unnecessary warnings :

os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'

TRAIN_PATH = r"C:\Users\Administrator\.cache\kagglehub\datasets\paultimothymooney\chest-xray-pneumonia\versions\2\chest_xray\train"
TEST_PATH = r"C:\Users\Administrator\.cache\kagglehub\datasets\paultimothymooney\chest-xray-pneumonia\versions\2\chest_xray\test"

#required hyperparametrts :

IMG_SIZE = (224,224)
BATCH_SIZE = 32
EPOCHS = 10

#Augmentation pass :

train_datagen = ImageDataGenerator(
    rescale = 1. /255 , 
    rotation_range = 20,
    width_shift_range = 0.1,
    height_shift_range = 0.1,
    zoom_range = 0.1,
    horizontal_flip = True
)

test_datagen = ImageDataGenerator(rescale = 1. / 255)

print("Loading training data")

#training dataset :

train_generator = train_datagen.flow_from_directory(
    TRAIN_PATH,
    target_size = IMG_SIZE,
    batch_size = BATCH_SIZE,
    class_mode = 'binary'
)

print("Loading the testing data")

#testing data :

test_generator = test_datagen.flow_from_directory(
    TEST_PATH,
    target_size = IMG_SIZE,
    batch_size = BATCH_SIZE,
    class_mode = 'binary',
    shuffle = False
)

#CNN MODEL  : Mob
# ileNetV2 :

base_model = tf.keras.applications.MobileNetV2(
    input_shape = (224 , 224, 3),
    include_top = False,
    weights = 'imagenet'
)
base_model.trainable = False          #blocks pre-fixed weights from training

# Structing the model :
model = models.Sequential(
    [
        base_model,
        layers.GlobalAveragePooling2D(),
        layers.Dense(128, activation='relu'),
        layers.Dropout(0.5),
        layers.Dense (1 , activation = 'sigmoid')    #0 = normal , 1 = pnuemonia
    ]
)

#compile the model : 

model.compile(
    optimizer = optimizers.Adam(learning_rate = 0.001),
    loss = 'binary_crossentropy',
    metrics = ['accuracy' , tf.keras.metrics.Recall()]
)


#start of training the model : 

print("Model Training Started!")

history = model.fit(
    train_generator,
    epochs = EPOCHS,
    validation_data = test_generator
)


model.save("chest_xray_model.h5")

print("Model Save done.")