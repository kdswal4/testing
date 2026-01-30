// Éléments DOM
        const uploadForm = document.getElementById('upload-form');
        const imageUpload = document.getElementById('image-upload');
        const imageName = document.getElementById('image-name');
        const imageGallery = document.getElementById('image-gallery');
        const totalImagesElement = document.getElementById('total-images');
        const todayImagesElement = document.getElementById('today-images');
        const totalSizeElement = document.getElementById('total-size');
        const clearAllBtn = document.getElementById('clear-all-btn');
        const galleryInfo = document.getElementById('gallery-info');
        const notification = document.getElementById('notification');
        
        // Données de la galerie
        let galleryData = [];
        let todayCount = 0;
        let totalSize = 0;
        
        // Images initiales de démonstration
        const initialImages = [
            { id: 1, name: "première_image.jpg", url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb", size: 2.1 },
            { id: 2, name: "deuxième_image.png", url: "https://images.unsplash.com/photo-1519681393784-d120267933ba", size: 1.8 },
            { id: 3, name: "troisième_image.gif", url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e", size: 3.2 },
            { id: 4, name: "quatrième_image.jpg", url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e", size: 2.5 },
            { id: 5, name: "cinquième_image.png", url: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05", size: 2.7 },
            { id: 6, name: "sixième_image.jpg", url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470", size: 1.9 }
        ];
        
        // Initialisation de la galerie
        function initGallery() {
            // Charger les données depuis le localStorage ou utiliser les images initiales
            const savedData = localStorage.getItem('imageGalleryData');
            const savedToday = localStorage.getItem('todayCount');
            const savedSize = localStorage.getItem('totalSize');
            
            if (savedData) {
                galleryData = JSON.parse(savedData);
                todayCount = savedToday ? parseInt(savedToday) : 0;
                totalSize = savedSize ? parseFloat(savedSize) : 0;
            } else {
                galleryData = [...initialImages];
                // Calculer la taille totale des images initiales
                totalSize = initialImages.reduce((sum, image) => sum + image.size, 0);
                todayCount = 0;
                saveToLocalStorage();
            }
            
            updateGallery();
            updateStats();
        }
        
        // Sauvegarder les données dans le localStorage
        function saveToLocalStorage() {
            localStorage.setItem('imageGalleryData', JSON.stringify(galleryData));
            localStorage.setItem('todayCount', todayCount.toString());
            localStorage.setItem('totalSize', totalSize.toFixed(2));
        }
        
        // Mettre à jour les statistiques
        function updateStats() {
            totalImagesElement.textContent = galleryData.length;
            todayImagesElement.textContent = todayCount;
            totalSizeElement.textContent = totalSize.toFixed(2);
            galleryInfo.textContent = `${galleryData.length} image${galleryData.length > 1 ? 's' : ''} dans la galerie`;
        }
        
        // Afficher une notification
        function showNotification(message, type = 'success') {
            notification.textContent = message;
            notification.className = 'notification';
            notification.classList.add('show');
            
            // Changer la couleur selon le type
            if (type === 'error') {
                notification.style.backgroundColor = '#e74c3c';
            } else if (type === 'warning') {
                notification.style.backgroundColor = '#f39c12';
            } else {
                notification.style.backgroundColor = '#2ecc71';
            }
            
            // Masquer la notification après 3 secondes
            setTimeout(() => {
                notification.classList.remove('show');
            }, 3000);
        }
        
        // Mettre à jour l'affichage de la galerie
        function updateGallery() {
            imageGallery.innerHTML = '';
            
            galleryData.forEach((image, index) => {
                const imageContainer = document.createElement('div');
                imageContainer.className = 'image-container new-image';
                imageContainer.dataset.id = image.id;
                
                const imgElement = document.createElement('img');
                imgElement.src = image.url;
                imgElement.alt = image.name;
                
                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'delete-btn';
                deleteBtn.innerHTML = '×';
                deleteBtn.title = 'Supprimer cette image';
                
                // Ajouter l'événement de suppression
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    deleteImage(image.id);
                });
                
                const nameElement = document.createElement('p');
                nameElement.textContent = image.name;
                
                imageContainer.appendChild(imgElement);
                imageContainer.appendChild(deleteBtn);
                imageContainer.appendChild(nameElement);
                
                imageGallery.appendChild(imageContainer);
                
                // Retirer la classe d'animation après l'animation
                setTimeout(() => {
                    imageContainer.classList.remove('new-image');
                }, 500);
            });
        }
        
        // Ajouter une nouvelle image
        function addImage(file, customName = null) {
            // Vérifier si un fichier a été sélectionné
            if (!file) {
                showNotification('Veuillez sélectionner une image', 'error');
                return;
            }
            
            // Vérifier la taille du fichier (max 10MB)
            if (file.size > 10 * 1024 * 1024) {
                showNotification('L\'image est trop grande (max 10MB)', 'error');
                return;
            }
            
            // Créer une URL pour l'image
            const imageUrl = URL.createObjectURL(file);
            
            // Créer un objet image
            const newImage = {
                id: Date.now(), // ID unique basé sur le timestamp
                name: customName || file.name,
                url: imageUrl,
                size: parseFloat((file.size / (1024 * 1024)).toFixed(2)) // Taille en MB
            };
            
            // Ajouter à la galerie
            galleryData.push(newImage);
            todayCount++;
            totalSize += newImage.size;
            
            // Mettre à jour l'affichage
            updateGallery();
            updateStats();
            saveToLocalStorage();
            
            // Afficher une notification
            showNotification(`"${newImage.name}" a été ajoutée à la galerie`);
            
            // Réinitialiser le formulaire
            uploadForm.reset();
        }
        
        // Supprimer une image
        function deleteImage(imageId) {
            if (confirm('Voulez-vous vraiment supprimer cette image ?')) {
                // Trouver l'image à supprimer
                const imageIndex = galleryData.findIndex(img => img.id === imageId);
                
                if (imageIndex !== -1) {
                    const deletedImage = galleryData[imageIndex];
                    
                    // Libérer l'URL de l'objet
                    if (deletedImage.url.startsWith('blob:')) {
                        URL.revokeObjectURL(deletedImage.url);
                    }
                    
                    // Mettre à jour les statistiques
                    totalSize -= deletedImage.size;
                    
                    // Supprimer de la galerie
                    galleryData.splice(imageIndex, 1);
                    
                    // Mettre à jour l'affichage
                    updateGallery();
                    updateStats();
                    saveToLocalStorage();
                    
                    // Afficher une notification
                    showNotification(`"${deletedImage.name}" a été supprimée`, 'warning');
                }
            }
        }
        
        // Vider toute la galerie
        function clearAllImages() {
            if (galleryData.length === 0) {
                showNotification('La galerie est déjà vide', 'warning');
                return;
            }
            
            if (confirm('Voulez-vous vraiment supprimer toutes les images de la galerie ?')) {
                // Libérer toutes les URLs d'objets
                galleryData.forEach(image => {
                    if (image.url.startsWith('blob:')) {
                        URL.revokeObjectURL(image.url);
                    }
                });
                
                // Réinitialiser les données
                galleryData = [...initialImages];
                todayCount = 0;
                totalSize = initialImages.reduce((sum, image) => sum + image.size, 0);
                
                // Mettre à jour l'affichage
                updateGallery();
                updateStats();
                saveToLocalStorage();
                
                // Afficher une notification
                showNotification('Toutes les images ont été supprimées', 'error');
            }
        }
        
        // Gérer la soumission du formulaire
        uploadForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const file = imageUpload.files[0];
            const customName = imageName.value.trim() || null;
            
            addImage(file, customName);
        });
        
        // Gérer le bouton "Vider la galerie"
        clearAllBtn.addEventListener('click', clearAllImages);
        
        // Initialiser la galerie au chargement de la page
        document.addEventListener('DOMContentLoaded', initGallery);