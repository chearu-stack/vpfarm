(() => {
    const groups = [
        ['all', 'Все рецепты'], ['turkey', 'Индейка'], ['chicken', 'Курица'], ['duck', 'Индоутка'],
        ['goose', 'Гусь'], ['eggs', 'Яйца'], ['offal', 'Субпродукты'], ['preserves', 'Тушёнка'],
    ];
    const params = new URLSearchParams(window.location.search);
    const filters = document.getElementById('recipe-filters');
    const cards = [...document.querySelectorAll('.recipe-card[data-group]')];
    const context = document.getElementById('recipes-context');
    const heading = document.getElementById('recipe-list-title');
    const grid = document.getElementById('recipe-grid');
    const select = document.querySelector('.recipe-filter-select');
    const requestedRecipe = params.get('recipe');
    let missingMessage = null;
    if (requestedRecipe) {
        const card = cards.find((item) => item.dataset.recipeId === requestedRecipe);
        if (card) {
            const link = card.querySelector('.recipe-card-link');
            if (link) window.location.replace(link.href);
        }
    }

    function setMissingMessage(message) {
        if (!missingMessage) {
            missingMessage = document.createElement('p');
            missingMessage.className = 'recipe-empty recipe-filter-empty';
            grid.append(missingMessage);
        }
        missingMessage.textContent = message;
        missingMessage.hidden = false;
    }

    function selectGroup(key, updateUrl = true) {
        const known = groups.some(([group]) => group === key);
        const active = known ? key : 'all';
        cards.forEach((card) => { card.hidden = !known || (active !== 'all' && card.dataset.group !== active); });
        if (missingMessage) missingMessage.hidden = known;
        document.querySelectorAll('.recipe-filter[data-filter]').forEach((button) => {
            button.setAttribute('aria-pressed', String(button.dataset.filter === active));
        });
        if (select) select.value = active;
        const label = groups.find(([group]) => group === active)?.[1] || 'Все рецепты';
        if (heading) heading.textContent = active === 'all' ? 'Рецепты' : `Рецепты: ${label.toLowerCase()}`;
        if (context) {
            context.hidden = active === 'all' && known;
            context.textContent = !known
                ? 'Не удалось определить продукт по ссылке. Можно выбрать другую подборку.'
                : active === 'all' ? '' : 'Подборка рецептов из выбранного продукта. Выберите блюдо, чтобы посмотреть полный рецепт.';
        }
        if (updateUrl) {
            if (active === 'all') params.delete('product');
            else params.set('product', active);
            params.delete('recipe');
            const query = params.toString();
            history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash || '#recipe-list'}`);
        }
    }

    document.querySelectorAll('.recipe-filter[data-filter]').forEach((button) => {
        button.addEventListener('click', () => selectGroup(button.dataset.filter));
    });
    if (select) select.addEventListener('change', () => selectGroup(select.value));
    const requestedGroup = params.get('product') || 'all';
    selectGroup(requestedGroup, false);
    if (requestedRecipe && !cards.some((item) => item.dataset.recipeId === requestedRecipe)) {
        if (heading) heading.textContent = 'Рецепт не найден';
        if (context) {
            context.hidden = false;
            context.textContent = 'Возможно, ссылка устарела. Выберите рецепт из подборки.';
        }
        cards.forEach((card) => { card.hidden = true; });
        setMissingMessage('Такого рецепта нет. Перейдите ко всем рецептам и выберите блюдо из списка.');
    }

    const menuButton = document.querySelector('.products-menu-toggle');
    const nav = document.getElementById('recipes-nav');
    if (menuButton && nav) {
        menuButton.addEventListener('click', () => {
            const isOpen = nav.classList.toggle('is-open');
            menuButton.setAttribute('aria-expanded', String(isOpen));
        });
        nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
            nav.classList.remove('is-open');
            menuButton.setAttribute('aria-expanded', 'false');
        }));
    }
})();
