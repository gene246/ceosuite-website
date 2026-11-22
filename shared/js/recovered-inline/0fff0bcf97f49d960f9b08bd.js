
                            document.addEventListener('DOMContentLoaded', function() {
                                const block = document.querySelector('.ceo-contact-us-by-location');
                                if (block) {
                                    const dropdownOptions = block.querySelectorAll('.custom-dropdown-option li');
                                    const locationItems = block.querySelectorAll('.contact-location-item');

                                    dropdownOptions.forEach(option => {
                                        option.addEventListener('click', function() {
                                            const selectedVal = this.getAttribute('data-value');
                                            locationItems.forEach(item => {
                                                if (item.getAttribute('data-location') === selectedVal) {
                                                    item.style.display = 'block';
                                                } else {
                                                    item.style.display = 'none';
                                                }
                                            });
                                        });
                                    });
                                }
                            });
                        