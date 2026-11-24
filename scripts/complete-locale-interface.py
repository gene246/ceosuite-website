"""Add route-keyed official navigation labels and translations for the redesigned UI."""
import json
import re
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
from lxml import html

ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/'shared/data/localization'
settings=json.loads((DATA/'regions.json').read_text(encoding='utf8'))
ui=json.loads((DATA/'interface.json').read_text(encoding='utf8'))

def links(doc):
    output=defaultdict(list)
    for a in doc.xpath('//header//a[@href]'):
        p=urlsplit(a.get('href'))
        if not p.path or p.path=='/' or p.scheme in ['tel','mailto']:continue
        route=re.sub(r'^/(?:workwise/)?[a-z]{2,3}-[a-z]{2,4}/','/',p.path)
        value=' '.join(a.text_content().split())
        if value and '<' not in value and value!='Image':output[route+'?'+p.query].append(value)
    return output

for brand in ['ceosuite','workwise']:
    source=links(html.fromstring((ROOT/'docs/reports/localization'/f"{brand}-{'en-hk' if brand=='workwise' else 'en-sg'}.html").read_text(encoding='utf8')))
    for locale in settings[brand]['locales']:
        file=DATA/f'{brand}-{locale}.json'
        if locale.startswith('en-') or not file.exists():continue
        target=links(html.fromstring((ROOT/'docs/reports/localization'/f'{brand}-{locale}.html').read_text(encoding='utf8')))
        catalog=json.loads(file.read_text(encoding='utf8'))
        for route,values in source.items():
            if route not in target:continue
            # A route can occur repeatedly in desktop/mobile headers. Its first label is canonical.
            english=values[0];translated=target[route][0]
            if english==translated:continue
            catalog['messages'][english]=translated
            for page in catalog['pageMessages'].values():page[english]=translated
        file.write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n',encoding='utf8')

keys=['Private Offices','Learn More','Find a Workspace','Our Solutions','Take a 3D Tour','Our offices across Asia','All States','Offices Across Asia','Featured Offices','Choose an office','Open Tour in Matterport','Explore the Space at Your Own Pace','View This Office ↗','A workspace that reflects your ambition. A team that supports your business.','Explore our office locations','Contact us','Representative office and SMEs','Short-term swing space','Risk-free new market entry','Corporate training','Business travelers','Start-up with limited budget','SME with regional presence']
values={
'zh-Hant':['私人辦公室','了解更多','尋找辦公空間','我們的解決方案','體驗 3D 導覽','我們在亞洲的辦公室','所有城市','亞洲各地辦公室','精選辦公室','選擇辦公室','在 Matterport 開啟導覽','按自己的步調探索空間','查看此辦公室 ↗','與您的抱負相稱的工作空間，支持您業務的專業團隊。','探索我們的辦公地點','聯絡我們','代表處與中小企業','短期過渡辦公空間','低風險開拓新市場','企業培訓','商務旅客','預算有限的初創企業','拓展區域業務的中小企業'],
'zh-Hans':['私人办公室','了解更多','寻找办公空间','我们的解决方案','体验 3D 导览','我们在亚洲的办公室','所有城市','亚洲各地办公室','精选办公室','选择办公室','在 Matterport 开启导览','按自己的节奏探索空间','查看此办公室 ↗','与您的抱负相称的工作空间，支持您业务的专业团队。','探索我们的办公地点','联系我们','代表处与中小企业','短期过渡办公空间','低风险开拓新市场','企业培训','商务旅客','预算有限的初创企业','拓展区域业务的中小企业'],
'ko':['개인 사무실','자세히 보기','업무 공간 찾기','솔루션','3D 투어 보기','아시아 전역의 오피스','모든 도시','아시아 전역의 오피스','추천 오피스','오피스 선택','Matterport에서 투어 열기','나만의 속도로 공간 둘러보기','이 오피스 보기 ↗','당신의 목표에 어울리는 업무 공간. 비즈니스를 지원하는 전문 팀.','오피스 위치 둘러보기','문의하기','대표 사무소 및 중소기업','단기 임시 사무 공간','새로운 시장 진출을 위한 유연한 선택','기업 교육','출장자','예산이 제한된 스타트업','지역 거점을 둔 중소기업'],
'ja':['プライベートオフィス','詳細を見る','ワークスペースを探す','ソリューション','3Dツアーを見る','アジア各地のオフィス','すべての都市','アジア各地のオフィス','おすすめのオフィス','オフィスを選択','Matterportでツアーを開く','ご自分のペースで空間を探索','このオフィスを見る ↗','あなたの目標にふさわしい空間。ビジネスを支える専門チーム。','オフィスの拠点を探す','お問い合わせ','駐在員事務所・中小企業','短期の仮設オフィス','柔軟な新市場進出','企業研修','出張者','限られた予算のスタートアップ','地域拠点を持つ中小企業'],
'ms':['Pejabat Persendirian','Ketahui Lebih Lanjut','Cari Ruang Kerja','Penyelesaian Kami','Lihat Lawatan 3D','Pejabat Kami di Asia','Semua Bandar','Pejabat di Seluruh Asia','Pejabat Pilihan','Pilih pejabat','Buka Lawatan di Matterport','Terokai Ruang Mengikut Rentak Anda','Lihat Pejabat Ini ↗','Ruang kerja yang mencerminkan cita-cita anda. Pasukan yang menyokong perniagaan anda.','Terokai lokasi pejabat kami','Hubungi kami','Pejabat perwakilan dan PKS','Ruang pejabat sementara','Kemasukan pasaran baharu yang fleksibel','Latihan korporat','Pengembara perniagaan','Syarikat baharu dengan bajet terhad','PKS dengan kehadiran serantau'],
'id':['Kantor Pribadi','Pelajari Lebih Lanjut','Cari Ruang Kerja','Solusi Kami','Lihat Tur 3D','Kantor Kami di Asia','Semua Kota','Kantor di Seluruh Asia','Kantor Pilihan','Pilih kantor','Buka Tur di Matterport','Jelajahi Ruang Sesuai Keinginan Anda','Lihat Kantor Ini ↗','Ruang kerja yang mencerminkan ambisi Anda. Tim yang mendukung bisnis Anda.','Jelajahi lokasi kantor kami','Hubungi kami','Kantor perwakilan dan UKM','Ruang kantor sementara','Pilihan fleksibel untuk memasuki pasar baru','Pelatihan perusahaan','Pelaku perjalanan bisnis','Perusahaan rintisan dengan anggaran terbatas','UKM dengan kehadiran regional'],
'fil':['Mga Pribadong Opisina','Alamin Pa','Humanap ng Workspace','Aming mga Solusyon','Tingnan ang 3D Tour','Aming mga Opisina sa Asya','Lahat ng Lungsod','Mga Opisina sa Buong Asya','Mga Tampok na Opisina','Pumili ng opisina','Buksan ang Tour sa Matterport','Galugarin ang Espasyo sa Sariling Bilis','Tingnan ang Opisinang Ito ↗','Workspace para sa inyong mga mithiin. Pangkat na sumusuporta sa inyong negosyo.','Tuklasin ang aming mga lokasyon','Makipag-ugnayan','Mga representative office at SME','Pansamantalang opisina','Flexible na pagpasok sa bagong merkado','Pagsasanay sa kumpanya','Mga business traveler','Startup na may limitadong badyet','SME na may presensya sa rehiyon'],
'th':['สำนักงานส่วนตัว','ดูรายละเอียด','ค้นหาพื้นที่ทำงาน','โซลูชันของเรา','ชมทัวร์ 3D','สำนักงานของเราทั่วเอเชีย','ทุกเมือง','สำนักงานทั่วเอเชีย','สำนักงานแนะนำ','เลือกสำนักงาน','เปิดทัวร์ใน Matterport','สำรวจพื้นที่ในแบบของคุณ','ดูสำนักงานนี้ ↗','พื้นที่ทำงานที่สะท้อนเป้าหมายของคุณ พร้อมทีมงานที่สนับสนุนธุรกิจของคุณ','สำรวจทำเลสำนักงานของเรา','ติดต่อเรา','สำนักงานตัวแทนและธุรกิจ SME','พื้นที่สำนักงานชั่วคราว','ทางเลือกที่ยืดหยุ่นสำหรับตลาดใหม่','การฝึกอบรมองค์กร','ผู้เดินทางเพื่อธุรกิจ','สตาร์ทอัพที่มีงบประมาณจำกัด','ธุรกิจ SME ที่มีสาขาในภูมิภาค'],
'vi':['Văn phòng riêng','Tìm hiểu thêm','Tìm không gian làm việc','Giải pháp của chúng tôi','Xem tham quan 3D','Văn phòng của chúng tôi tại châu Á','Tất cả thành phố','Văn phòng khắp châu Á','Văn phòng nổi bật','Chọn văn phòng','Mở chuyến tham quan trên Matterport','Khám phá không gian theo cách của bạn','Xem văn phòng này ↗','Không gian làm việc xứng tầm tham vọng. Đội ngũ đồng hành cùng doanh nghiệp.','Khám phá các địa điểm văn phòng','Liên hệ','Văn phòng đại diện và doanh nghiệp vừa và nhỏ','Không gian văn phòng tạm thời','Linh hoạt gia nhập thị trường mới','Đào tạo doanh nghiệp','Khách đi công tác','Doanh nghiệp khởi nghiệp có ngân sách hạn chế','Doanh nghiệp vừa và nhỏ hoạt động trong khu vực']}
for language,translations in values.items():
    assert len(translations)==len(keys),(language,len(translations),len(keys))
    ui[language].update(dict(zip(keys,translations)))
(DATA/'interface.json').write_text(json.dumps(ui,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('Completed official route-keyed navigation labels and redesigned interface text.')
