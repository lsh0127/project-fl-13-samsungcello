GUIDE

#작업 파일 경로
    -html :     \설계배포화면\html\fis\naib\
    -js :       \설계배포화면\js\fis\naib\
    -css :      \설계배포화면\css\fis\naib\

    -@sample :   \설계배포화면\html\fis\naib\@sample\
    -@common :  \설계배포화면\html\fis\naib\@common\



#공통 파일 경로 (asis)
    -공통 레파지토리의 공통 파일을 로컬 작업영역으로 호출하기위해 파일들을 임시로 작업폴더 내로 이동
    -브라우저 상으로 작업 확인을 할 수 있도록 푸쉬는 하지만 개발에는 반영하지 않음
    -개발 반영하지 않는다는 의미로 폴더명에 "@@" 접두어 사용
    
    ●경로
        -web 레파지토리 : \설계배포화면\@@web\
        -fis 레파지토리 : \설계배포화면\@@fis\



#ASIS Guide
    -전체 와꾸에서 iframe 으로 작업페이지를 불러오는 방식
    -작업페이지의 우측, 하단 여백은 기존 레이아웃에서 설정되므로 작업페이지 자체에서 여백을 주지않는다



#위젯
    -사용중인 위젯 : jqx widjet, anyfram ui
        사용중인 위젯은 그대로 사용하되 디자인 시안과 달라지는 부분은 감안함
    -jqx widjet : https://www.jqwidgets.com/jquery-widgets-documentation/



#ID 네이밍 규칙
    -접두어 규칙은 아래를 따르고 뒤는 작업자가 임의로 작성

    ●ID : 기존 cello에서 사용중인 규칙
        -입력창 :   ipt_
        -버튼 :     btn_
        -드롭다운 : cmd_
        -날짜 :     dap_
        -그리드 :   grd_
        -탭 :       tab_



#규칙
    -클래스
        검색 : search_wrap
        grid 관련 : grid_wrap
        table 관련 : tbl_wrap
        레이아웃 관련 : row_wrap

    -margin 값은 top 값만 주고 필요하면 공통 마진 클래스(mt20) 사용
    -본문 감싸는 wrapper 추가 (.naib)하여 기존 스타일 커스텀이 필요한 경우 이 클래스로 부터 상속하여 적용



#확인사항
    -새로 작업하는 css 스타일 이 naib 외의 전체 cello 페이지에 적용되지 않도록 하기 위해 아래 방법중 선택
        1.naib.css 가 전체 페이지에서 호출되지 않고 작업하는 페이지에만 적용
        2.body에 .naib 클래스 추가하여 모든 스타일을 .naib 에서 상속받아 적용
        3.아예 새로운 마크업 구성
    -팝업은 본문 iframe 밖 별도의 iframe 에서 호출되고 기존 사용되는 플러그인으로 마크업을 뿌려주기 때문에 팝업 스타일의 커스터마이징 방법 강구해야 함
        -> 팝업은 adm 에서 공통으로 관리하는 플러그인 사용하고 있어서 스타일 커스터마이징 불가능
        -> 팝업스타일은 기존 스타일 유지하기로 결정 (2023.02.08)



#작업
    -CSS : naib.css 안에서 각 작업자 전용 css를 import 하여 작업하고 추후 취합
    -JS : html 과 매칭되는 js 파일을 js폴더 하위에 해당 하는 html 파일과 같은 경로, 파일명으로 생성
    -작업페이지는 스타일 중첩 및 기존 스타일 커스터마이징을 위해 body 하위에  .naib로 페이지 전체를 감싸서 작업한다



#사이트 잡식
    -cello
        └bpo(cello plus)
            └fis(국제물류 모듈)
        ├rapid
        └squre
   
    bpo : 전자의 로직이 많이 적용된 물류시스템
    rapid : 대외화주에 물류 서비스를 제공하기 위해 bpo보다 가볍고 심플하게 만든 물류시스템


