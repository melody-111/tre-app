import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const ImageUpload = ({
  onImageSelect,
  maxImages = 5,
  quality = 0.8,
  allowsEditing = true,
  mediaType = 'photo',
}) => {
  const [selectedImages, setSelectedImages] = useState([]);
  const [uploading, setUploading] = useState(false);

  const requestCameraPermission = async () => {
    try {
      const result = await request(PERMISSIONS.ANDROID.CAMERA);
      return result === RESULTS.GRANTED;
    } catch (error) {
      console.error('Camera permission error:', error);
      return false;
    }
  };

  const requestStoragePermission = async () => {
    try {
      const result = await request(PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE);
      return result === RESULTS.GRANTED;
    } catch (error) {
      console.error('Storage permission error:', error);
      return false;
    }
  };

  const showImagePicker = () => {
    Alert.alert(
      'Select Image',
      'Choose an option',
      [
        { text: 'Camera', onPress: openCamera },
        { text: 'Gallery', onPress: openGallery },
        { text: 'Cancel', style: 'cancel' },
      ],
      { cancelable: true }
    );
  };

  const openCamera = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Toast.show({
        type: 'error',
        text1: 'Permission Denied',
        text2: 'Camera permission is required to take photos',
      });
      return;
    }

    const options = {
      mediaType,
      quality,
      allowsEditing,
      storageOptions: {
        skipBackup: true,
        path: 'images',
      },
    };

    launchCamera(options, handleImageResponse);
  };

  const openGallery = async () => {
    const hasPermission = await requestStoragePermission();
    if (!hasPermission) {
      Toast.show({
        type: 'error',
        text1: 'Permission Denied',
        text2: 'Storage permission is required to access gallery',
      });
      return;
    }

    const options = {
      mediaType,
      quality,
      allowsEditing,
      selectionLimit: maxImages - selectedImages.length,
      storageOptions: {
        skipBackup: true,
        path: 'images',
      },
    };

    launchImageLibrary(options, handleImageResponse);
  };

  const handleImageResponse = (response) => {
    if (response.didCancel || response.errorMessage) {
      return;
    }

    if (response.assets) {
      const newImages = response.assets.map((asset) => ({
        uri: asset.uri,
        type: asset.type,
        name: asset.fileName || `image_${Date.now()}.jpg`,
        size: asset.fileSize,
      }));

      const updatedImages = [...selectedImages, ...newImages];
      
      if (updatedImages.length > maxImages) {
        Toast.show({
          type: 'error',
          text1: 'Too Many Images',
          text2: `Maximum ${maxImages} images allowed`,
        });
        return;
      }

      setSelectedImages(updatedImages);
      onImageSelect(updatedImages);
    }
  };

  const removeImage = (index) => {
    const updatedImages = selectedImages.filter((_, i) => i !== index);
    setSelectedImages(updatedImages);
    onImageSelect(updatedImages);
  };

  const uploadImages = async () => {
    if (selectedImages.length === 0) {
      Toast.show({
        type: 'error',
        text1: 'No Images',
        text2: 'Please select images to upload',
      });
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      
      selectedImages.forEach((image, index) => {
        formData.append('images', {
          uri: image.uri,
          type: image.type,
          name: image.name,
        });
      });

      const token = await AsyncStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        Toast.show({
          type: 'success',
          text1: 'Upload Successful',
          text2: 'Images uploaded successfully',
        });
        
        setSelectedImages([]);
        onImageSelect([]);
        return result;
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      Toast.show({
        type: 'error',
        text1: 'Upload Failed',
        text2: 'Failed to upload images',
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Upload Button */}
      <TouchableOpacity style={styles.uploadButton} onPress={showImagePicker}>
        <Text style={styles.uploadButtonText}>
          📷 Select Images ({selectedImages.length}/{maxImages})
        </Text>
      </TouchableOpacity>

      {/* Selected Images */}
      {selectedImages.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imageContainer}>
          {selectedImages.map((image, index) => (
            <View key={index} style={styles.imageWrapper}>
              <Image source={{ uri: image.uri }} style={styles.image} />
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => removeImage(index)}
              >
                <Text style={styles.removeButtonText}>✕</Text>
              </TouchableOpacity>
              <Text style={styles.imageName} numberOfLines={1}>
                {image.name}
              </Text>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Upload Button */}
      {selectedImages.length > 0 && (
        <TouchableOpacity
          style={[styles.submitButton, uploading && styles.disabledButton]}
          onPress={uploadImages}
          disabled={uploading}
        >
          <Text style={styles.submitButtonText}>
            {uploading ? '⏳ Uploading...' : `🚀 Upload ${selectedImages.length} Image${selectedImages.length > 1 ? 's' : ''}`}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  uploadButton: {
    backgroundColor: '#3B82F6',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  uploadButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  imageContainer: {
    marginBottom: 16,
  },
  imageWrapper: {
    marginRight: 12,
    alignItems: 'center',
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  removeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#EF4444',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  imageName: {
    marginTop: 4,
    fontSize: 12,
    color: '#6B7280',
    width: 100,
    textAlign: 'center',
  },
  submitButton: {
    backgroundColor: '#10B981',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#9CA3AF',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ImageUpload;
