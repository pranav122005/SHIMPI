(() => {
  const configurator = document.getElementById('garmentConfigurator');
  const categoriesContainer = document.getElementById('garmentCategories');
  
  if (!configurator || !categoriesContainer) return;

  // Wait for mannequin API to be available
  const initializeConfigurator = () => {
    if (!window.shimpiMannequin) {
      setTimeout(initializeConfigurator, 100);
      return;
    }

    const config = window.shimpiMannequin.getGarmentConfig();
    const selected = window.shimpiMannequin.getSelectedGarments();

    // Build UI for each category
    Object.values(config).forEach(category => {
      const categoryEl = document.createElement('div');
      categoryEl.className = 'garment-category';
      
      const label = document.createElement('p');
      label.className = 'garment-category__label';
      label.textContent = category.name;
      categoryEl.appendChild(label);
      
      const optionsContainer = document.createElement('div');
      optionsContainer.className = 'garment-category__options';
      
      // Add "None" option for optional categories
      if (category.default === null) {
        const noneOption = document.createElement('button');
        noneOption.className = 'garment-option is-none';
        noneOption.textContent = 'None';
        noneOption.setAttribute('aria-label', `No ${category.name}`);
        noneOption.setAttribute('data-category', category.id);
        noneOption.setAttribute('data-option', 'none');
        
        if (!selected[category.id]) {
          noneOption.classList.add('is-selected');
        }
        
        noneOption.addEventListener('click', () => {
          window.shimpiMannequin.selectGarment(category.id, null);
          updateSelectionState(category.id, null);
        });
        
        optionsContainer.appendChild(noneOption);
      }
      
      // Add garment options
      category.options.forEach(option => {
        const optionBtn = document.createElement('button');
        optionBtn.className = 'garment-option';
        optionBtn.textContent = option.name;
        optionBtn.setAttribute('aria-label', `${option.name} ${category.name}`);
        optionBtn.setAttribute('data-category', category.id);
        optionBtn.setAttribute('data-option', option.id);
        
        if (selected[category.id] === option.id) {
          optionBtn.classList.add('is-selected');
        }
        
        optionBtn.addEventListener('click', () => {
          window.shimpiMannequin.selectGarment(category.id, option.id);
          updateSelectionState(category.id, option.id);
        });
        
        optionsContainer.appendChild(optionBtn);
      });
      
      categoryEl.appendChild(optionsContainer);
      categoriesContainer.appendChild(categoryEl);
    });
  };

  // Update visual selection state
  const updateSelectionState = (categoryId, selectedOptionId) => {
    const buttons = categoriesContainer.querySelectorAll(`[data-category="${categoryId}"]`);
    buttons.forEach(btn => {
      const optionId = btn.getAttribute('data-option');
      if (optionId === 'none') {
        btn.classList.toggle('is-selected', selectedOptionId === null);
      } else {
        btn.classList.toggle('is-selected', selectedOptionId === optionId);
      }
    });
  };

  // Start initialization
  initializeConfigurator();
})();