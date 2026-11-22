
    document.addEventListener('DOMContentLoaded', function () {
        document.querySelectorAll('.faq-question').forEach(function (question) {
            question.addEventListener('click', function () {
                const faq_content = question.closest('.faq-content');
                const isActive = faq_content.classList.contains('active');
                document.querySelectorAll('.faq-content.active').forEach(function (activeContent) {
                    activeContent.classList.remove('active');
                });
                if (faq_content) {
                    if (!isActive) {
                        faq_content.classList.toggle('active');
                    }

                }
            })
        });
        document.querySelectorAll('.faq-tab').forEach(function (tab) {
            tab.addEventListener('click', function () {
                const tab_name = tab.getAttribute('id');
                document.querySelectorAll('.faq-tab.active').forEach(function (activeTab) {
                    activeTab.classList.remove('active');
                })
                tab.classList.add('active');
                document.querySelectorAll('.faq-tab-content').forEach(function (content) {
                    const content_id = content.getAttribute('data-id');
                    if (content_id === tab_name) {
                        content.classList.add('active');
                    } else {
                        content.classList.remove('active');
                    }
                })
            })

        });
        const searchInput = document.getElementById("faqSearch");
        const tabContents = document.querySelectorAll(".faq-tab-content");
        const tabButtons = document.querySelectorAll(".faq-tab");
        let typingTimer;
        const delay = 500;
        function runSearch(search) {
            const keyword = search.toLowerCase().trim();

            let firstMatchTab = null;

            tabContents.forEach(tab => {
                let hasMatchInTab = false;

                const items = tab.querySelectorAll(".faq-content");

                items.forEach(item => {
                    const q = item.querySelector(".faq-question")?.innerText.toLowerCase() || "";
                    const a = item.querySelector(".faq-answer")?.innerText.toLowerCase() || "";

                    const match = q.includes(keyword) || a.includes(keyword);

                    item.style.display = match ? "block" : "none";

                    if (match) hasMatchInTab = true;
                });

                // show/hide whole tab
                tab.style.display = hasMatchInTab || keyword === "" ? "block" : "none";

                if (hasMatchInTab && !firstMatchTab) {
                    firstMatchTab = tab.getAttribute("data-id");
                }
            });

            // auto switch to first matching tab
            if (firstMatchTab) {
                tabButtons.forEach(btn => btn.classList.remove("active"));

                const activeBtn = document.querySelector(`[id="${firstMatchTab}"]`);
                if (activeBtn) activeBtn.classList.add("active");

                tabContents.forEach(tab => {
                    tab.classList.toggle("active", tab.getAttribute("data-id") === firstMatchTab);
                });
            }
        }
        if (searchInput) {
            searchInput.addEventListener("input", function () {
                clearTimeout(typingTimer);

                typingTimer = setTimeout(() => {
                    runSearch(this.value);
                }, delay);
            });
        }
    })
