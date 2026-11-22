
    document.addEventListener('DOMContentLoaded',function(){
        const position_button=document.querySelector('.open-position-btn');
        const position_list_container=document.querySelector('.ceo-open-position');
        if(position_button){
            position_button.addEventListener('click',function(){
                window.scrollTo({
                    top:Math.max(0,(position_list_container?.getBoundingClientRect().top || 0)+window.scrollY-90),
                    behavior:'smooth'
                })
            })
        }
    })
