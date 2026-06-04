document.addEventListener('DOMContentLoaded', () => {

    document
        .querySelectorAll('.delete-list-btn')
        .forEach(button => {

            button.addEventListener(
                'click',
                async () => {

                    const listName = button.dataset.name;

                    if (
                        !confirm(`Delete "${listName}"?`)
                    ) {
                        return;
                    }

                    const listId = button.dataset.id;

                    const response =
                        await fetch(
                            `/api/lists/${listId}`,
                            {
                                method: 'DELETE'
                            }
                        );

                    if (response.ok) {

                        button.closest('li').remove();

                    } else {

                        alert(
                            'Failed to delete list.'
                        );
                    }
                }
            );
        });
});