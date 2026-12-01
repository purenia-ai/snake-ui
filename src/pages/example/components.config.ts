// 分包目录负责路由组织；该配置只表达用户可理解的语义分类。
// 分组与文档站组件侧边栏（docs/.vitepress/component-groups.ts）保持一致。
export interface ComponentItem {
    path: string;
    title: string;
    titleEn: string;
    desc: string;
    descEn: string;
    cms?: boolean;
}

export interface ComponentGroup {
    groupName: string;
    groupNameEn: string;
    icon: string;
    list: ComponentItem[];
}

const englishDescriptions: Record<string, string> = {
    Button: 'Trigger actions with primary, plain, disabled and loading states.',
    Icon: 'A versatile icon set with customizable size and color.',
    Badge: 'Hang count or dot badges on the corner of any content.',
    Image: 'Display images with lazy loading, placeholders, rounded corners and fit modes.',
    ImageCropper: 'Crop a picked image with drag, pinch zoom and rotation, then export a temp file.',
    Avatar: 'Show user or brand avatars with image, text and icon fallbacks, plus overlapping groups.',
    Loading: 'Show consistent loading states for components and pages.',
    Skeleton: 'Preview page structure while content loads.',
    Transition: 'Create consistent enter and leave animations across platforms.',
    RootPortal: 'Move overlays to the page root so fixed layers work in complex layouts.',
    Text: 'Format prices, masked values, dates, links and other text.',
    Link: 'Open links or copy them to the clipboard across platforms.',
    Form: 'Manage fields, validation rules, reset actions and errors together.',
    Input: 'Single-line input with clear, password and slot options.',
    Textarea: 'Multi-line input with auto height and character counts.',
    Checkbox: 'Select multiple values individually or as a group.',
    Radio: 'Select one value individually or from a group.',
    Switch: 'Toggle boolean or custom switch values.',
    Slider: 'Choose a value by tapping or dragging.',
    Search: 'Search input with a placeholder, clear action and action button.',
    Picker: 'Choose from single, multiple or linked columns in a bottom sheet.',
    SelectPicker: 'Pick from a bottom sheet list with single or multiple selection, search and limits.',
    Upload: 'Upload images, videos and files with OSS adapter support.',
    VerificationCode: 'Track verification code countdown state and copy across pages.',
    Calendar: 'Pick single or range dates with lunar dates and holidays.',
    Loadmore: 'Show ready, loading, no-more and load-failure states with one-tap retry.',
    LineProgress: 'Show task progress with a line, stripes and percentage.',
    CircleProgress: 'Show task progress on a canvas ring with rounded caps.',
    ReadMore: 'Collapse long content and expand it on demand.',
    Empty: 'Explain an empty state and guide the next action.',
    'Count Down': 'Count down to an event or campaign deadline.',
    QrCode: 'Render text or links into a scannable QR code.',
    NoticeBar: 'Scroll notices horizontally or rotate multiple notices vertically.',
    Overlay: 'Separate the current page from a floating layer.',
    Tooltip: 'Show short explanations beside a trigger element.',
    Popup: 'Present content in a panel that enters from any side.',
    NoNetwork: 'Detect lost connectivity and offer a full-screen retry action.',
    Swiper: 'Show slides with autoplay, indicators and titles.',
    Sticky: 'Keep important content visible while the page scrolls.',
    Backtop: 'Return to the top of a long page with one tap.',
    Fab: 'Float a primary action over the page, with a draggable button and a four-way action menu.',
    Line: 'Separate content horizontally or vertically with fine lines.',
    Cell: 'Build grouped rows for settings, profiles and lists.',
    Navbar: 'Navigate between pages with back actions and safe-area support.',
    Tabbar: 'Build primary bottom navigation with active states, badges and safe-area support.',
    Tabs: 'Switch quickly between content at the same level.',
    Subsection: 'Choose between a small set of exclusive options.',
    ButtonSort: 'Cycle through ascending, descending and default sort order.',
    DropMenu: 'Coordinate multiple expandable menu options.',
    IndexList: 'Jump between groups using an alphabetical index.',
    IndexListPanel: 'Browse indexed groups inside a popup or fixed-height area.',
    IndexAnchor: 'Mark content groups within an indexed list.',
    'Snake CMS': 'Render a CMS page from configuration with full v1 / v2 block coverage.',
    CustomModule: 'Insert custom business content through named slots.',
    Images: 'Show one or more images from CMS layout data.',
    PictureAds: 'Rotate banner ads with configurable spacing, corners and timing.',
    MagicCube: 'Arrange marketing images and links in a configurable grid.',
    Videos: 'Play video content inside a CMS page.',
    RichTextBlock: 'Render formatted text and images edited in the CMS.',
    RichText: 'Parse and render full HTML rich text across platforms.',
    Notice: 'Display scrolling business announcements on a CMS page.',
    AuxiliarySegmentation: 'Add spacing or dividers between CMS blocks.',
    GraphicNavigation: 'Create quick links with icons and text.',
    CommoditySearch: 'Add a product search entry to a commerce page.',
    FloatingBubble: 'Keep a marketing or support entry in view.',
    PagePopup: 'Show a marketing popup for the current business context.',
    JumpApplet: 'Open a target mini program from a button.',
    Follow: 'Invite users to follow a brand or public account.',
    GoodsList: 'Show products in a grid with prices and status.',
    ActivityList: 'Browse and choose campaigns or auction sessions.',
    FilterSorts: 'Open product sorting and multi-condition filters.',
    ListSwitching: 'Switch product displays between list and grid.',
    Tag: 'Mark product traits, statuses and filters with short text labels.',
    Steps: 'Show progress through an ordered flow.',
    Collapse: 'Fold long content into expandable sections.',
    ActionSheet: 'Present a bottom action list for service, sharing and more.',
    Grid: 'Lay out entries in an evenly divided grid.',
    SwipeAction: 'Reveal list actions on swipe.',
    Coupon: 'Show coupon status and provide a claim action.'
};

const item = (path: string, title: string, titleEn: string, desc: string, cms = false): ComponentItem => ({
    path,
    title,
    titleEn,
    desc,
    descEn: englishDescriptions[titleEn],
    cms
});

const componentGroups: ComponentGroup[] = [
    {
        groupName: '基础组件',
        groupNameEn: 'Foundation',
        icon: '◈',
        list: [
            item(
                '/pages/componentsA/button/index',
                'Button 按钮',
                'Button',
                '触发即时操作，支持主题、朴素、禁用和加载状态。'
            ),
            item('/pages/componentsA/icon/index', 'Icon 图标', 'Icon', '常用图标集合，支持自定义尺寸与颜色。'),
            item(
                '/pages/componentsA/badge/index',
                'Badge 徽标',
                'Badge',
                '在内容右上角挂载数字或圆点徽标，角点居中定位。'
            ),
            item(
                '/pages/componentsA/image/index',
                'Image 图片',
                'Image',
                '图片展示，支持视口懒加载、占位、圆角与自适应模式。'
            ),
            item(
                '/pages/componentsA/imageCropper/index',
                'ImageCropper 图片裁剪',
                'ImageCropper',
                '选图后按比例裁剪，支持拖动、双指缩放与 90° 旋转，导出临时文件。'
            ),
            item(
                '/pages/componentsA/avatar/index',
                'Avatar 头像',
                'Avatar',
                '展示用户或品牌头像，支持图片、文字与图标兜底，可叠成头像组并折叠。'
            ),
            item(
                '/pages/componentsA/qrCode/index',
                'QrCode 二维码',
                'QrCode',
                '把文本或链接渲染为可扫描的二维码，支持中心 Logo 与导出图片。'
            ),
            item('/pages/componentsA/loading/index', 'Loading 加载', 'Loading', '统一展示组件和页面中的加载状态。'),
            item('/pages/componentsA/skeleton/index', 'Skeleton 骨架屏', 'Skeleton', '在首次加载时预显示页面结构。'),
            item(
                '/pages/componentsA/transition/index',
                'Transition 过渡动画',
                'Transition',
                '提供一致的跨端进出场动画。'
            ),
            item(
                '/pages/componentsA/rootPortal/index',
                'RootPortal 根节点传送',
                'RootPortal',
                '把内容传送到页面根节点，解决复杂布局下 fixed 弹层失效的问题。'
            ),
            item('/pages/componentsA/text/index', 'Text 文本', 'Text', '价格、脱敏、日期与链接等常用文本场景。'),
            item('/pages/componentsA/link/index', 'Link 超链接', 'Link', '跨端打开链接或复制到粘贴板。'),
            item(
                '/pages/componentsA/tag/index',
                'Tag 标签',
                'Tag',
                '以短文本标记商品属性、状态与筛选结果，支持镂空与关闭。'
            )
        ]
    },
    {
        groupName: '表单组件',
        groupNameEn: 'Form',
        icon: '✓',
        list: [
            item('/pages/componentsA/form/index', 'Form 表单', 'Form', '统一管理字段、规则校验、重置和错误状态。'),
            item('/pages/componentsA/input/index', 'Input 输入框', 'Input', '单行输入，支持清空、密码和前后插槽。'),
            item(
                '/pages/componentsA/textarea/index',
                'Textarea 文本域',
                'Textarea',
                '多行输入，支持自适应高度和字数统计。'
            ),
            item('/pages/componentsA/checkbox/index', 'Checkbox 复选框', 'Checkbox', '独立或成组选择多个值。'),
            item('/pages/componentsA/radio/index', 'Radio 单选框', 'Radio', '独立或成组选择单个值。'),
            item('/pages/componentsA/switch/index', 'Switch 开关', 'Switch', '切换布尔值或自定义开关值。'),
            item('/pages/componentsA/slider/index', 'Slider 滑动选择器', 'Slider', '通过点击或触摸拖动选择数值。'),
            item(
                '/pages/componentsA/search/index',
                'Search 搜索框',
                'Search',
                '集成占位、清除与操作按钮的常用搜索输入。'
            ),
            item('/pages/componentsA/picker/index', 'Picker 列选择器', 'Picker', '单列、多列与多列联动的底部选择器。'),
            item(
                '/pages/componentsA/keyboard/index',
                'Keyboard 虚拟键盘',
                'Keyboard',
                '底部虚拟键盘，输入数字、金额与身份证号，支持随机顺序与长按删除。'
            ),
            item(
                '/pages/componentsA/selectPicker/index',
                'SelectPicker 单复选选择器',
                'SelectPicker',
                '底部弹层内列表勾选，支持单选、多选、搜索与数量限制。'
            ),
            item(
                '/pages/componentsA/cascader/index',
                'Cascader 级联选择器',
                'Cascader',
                '按层级逐列下钻，支持异步加载与任意级可选。'
            ),
            item(
                '/pages/componentsA/upload/index',
                'Upload 文件上传',
                'Upload',
                '上传图片、视频和文件，支持 OSS 适配器。'
            ),
            item(
                '/pages/componentsA/verificationCode/index',
                'VerificationCode 验证码倒计时',
                'VerificationCode',
                '维护验证码倒计时状态与文案，界面由宿主自由组合。'
            ),
            item(
                '/pages/componentsA/calendar/index',
                'Calendar 日历',
                'Calendar',
                '单个或范围日期选择，支持农历与节日。'
            )
        ]
    },
    {
        groupName: '数据组件',
        groupNameEn: 'Data',
        icon: '▦',
        list: [
            item(
                '/pages/componentsA/loadmore/index',
                'Loadmore 加载更多',
                'Loadmore',
                '反馈可加载、加载中、没有更多与加载失败状态，失败后可一键重试。'
            ),
            item(
                '/pages/componentsA/lineProgress/index',
                'LineProgress 线形进度条',
                'LineProgress',
                '以线形进度展示任务完成情况，支持条纹与百分比。'
            ),
            item(
                '/pages/componentsA/circleProgress/index',
                'CircleProgress 环形进度条',
                'CircleProgress',
                'canvas 环形进度，中心透明，可放任意背景。'
            ),
            item(
                '/pages/componentsA/readMore/index',
                'ReadMore 阅读更多',
                'ReadMore',
                '长内容先收起一部分，点击展开全文。'
            ),
            item('/pages/componentsA/empty/index', 'Empty 空状态', 'Empty', '空数据占位并提供清晰的下一步提示。'),
            item(
                '/pages/componentsA/countDown/index',
                'CountDown 倒计时',
                'Count Down',
                '用于活动截止等场景的倒计时。'
            ),
            item(
                '/pages/componentsA/steps/index',
                'Steps 步骤条',
                'Steps',
                '按流程顺序展示进度，用于订单状态与物流轨迹。'
            ),
            item(
                '/pages/componentsA/collapse/index',
                'Collapse 折叠面板',
                'Collapse',
                '把长内容折叠成标题行，用于商品参数与常见问题。'
            )
        ]
    },
    {
        groupName: '反馈组件',
        groupNameEn: 'Feedback',
        icon: '◉',
        list: [
            item('/pages/componentsA/noticeBar/index', 'NoticeBar 通知栏', 'NoticeBar', '支持横向通知与纵向多条轮播。'),
            item('/pages/componentsA/overlay/index', 'Overlay 遮罩层', 'Overlay', '隔离当前页面与浮层操作。'),
            item('/pages/componentsA/tooltip/index', 'Tooltip 文字提示', 'Tooltip', '在触发元素旁展示简短说明。'),
            item('/pages/componentsA/popup/index', 'Popup 弹出层', 'Popup', '支持从不同方向出现并承载业务内容。'),
            item(
                '/pages/componentsA/noNetwork/index',
                'NoNetwork 无网络提示',
                'NoNetwork',
                '自动监听网络状态，断网时全屏提示并支持重试。'
            ),
            item(
                '/pages/componentsA/actionSheet/index',
                'ActionSheet 动作面板',
                'ActionSheet',
                '从底部弹出动作列表，承载客服、分享与更多操作。'
            )
        ]
    },
    {
        groupName: '布局组件',
        groupNameEn: 'Layout',
        icon: '▤',
        list: [
            item('/pages/componentsA/swiper/index', 'Swiper 轮播图', 'Swiper', '支持自动播放、指示器与标题展示。'),
            item('/pages/componentsA/sticky/index', 'Sticky 吸顶', 'Sticky', '滚动时将重要内容固定在页面顶部。'),
            item(
                '/pages/componentsA/backtop/index',
                'Backtop 回到顶部',
                'Backtop',
                '长页面滚动超过阈值后一键回到顶部。'
            ),
            item(
                '/pages/componentsA/fab/index',
                'Fab 悬浮按钮',
                'Fab',
                '悬浮在页面之上的主操作入口，支持八种停靠位置、四向动作菜单与拖动吸边。'
            ),
            item(
                '/pages/componentsA/line/index',
                'Line 分隔线',
                'Line',
                '以横向或竖向线条分隔内容块，支持半像素细线。'
            ),
            item(
                '/pages/componentsA/cell/index',
                'Cell 单元格',
                'Cell',
                '组合单元格条目与分组容器，用于设置和个人中心等列表场景。'
            ),
            item('/pages/componentsA/grid/index', 'Grid 宫格', 'Grid', '把入口按等分宽度排成九宫格，用于首页金刚区。'),
            item(
                '/pages/componentsA/swipeAction/index',
                'SwipeAction 滑动操作',
                'SwipeAction',
                '列表项左滑露出操作按钮，用于删除、收藏与取消订单。'
            )
        ]
    },
    {
        groupName: '导航组件',
        groupNameEn: 'Navigation',
        icon: '⌘',
        list: [
            item('/pages/componentsA/navbar/index', 'Navbar 导航栏', 'Navbar', '用于页面顶部导航并处理返回与安全区。'),
            item(
                '/pages/componentsA/tabbar/index',
                'Tabbar 底部导航栏',
                'Tabbar',
                '构建应用一级底部导航，支持角标、凸起按钮与安全区。'
            ),
            item('/pages/componentsA/tabs/index', 'Tabs 标签页', 'Tabs', '在同层级内容之间快速切换。'),
            item(
                '/pages/componentsA/subsection/index',
                'Subsection 分段选择器',
                'Subsection',
                '在少量互斥选项之间快速切换。'
            ),
            item(
                '/pages/componentsA/buttonSort/index',
                'ButtonSort 排序按钮',
                'ButtonSort',
                '在升序、降序和默认状态之间循环切换。'
            ),
            item(
                '/pages/componentsA/dropMenu/index',
                'DropMenu 下拉菜单',
                'DropMenu',
                '协调多个下拉菜单项的展开与关闭。'
            ),
            item(
                '/pages/componentsA/indexList/index',
                'IndexList 索引列表',
                'IndexList',
                '通过右侧索引快速定位分组内容。'
            ),
            item(
                '/pages/componentsA/indexListPanel/index',
                'IndexListPanel 容器索引列表',
                'IndexListPanel',
                '用于弹窗和定高区域的内部滚动索引列表。'
            ),
            item(
                '/pages/componentsA/indexAnchor/index',
                'IndexAnchor 索引锚点',
                'IndexAnchor',
                '定义索引列表中的内容分组位置。'
            )
        ]
    },
    {
        groupName: 'CMS 容器',
        groupNameEn: 'CMS Container',
        icon: '◧',
        list: [
            item(
                '/pages/componentsB/snakeCms/index',
                'Snake CMS 装修容器',
                'Snake CMS',
                '按配置顺序渲染 CMS 页面，完整覆盖 v1 / v2 两代组件。',
                true
            ),
            item(
                '/pages/componentsB/customModule/index',
                'CustomModule 自定义模块',
                'CustomModule',
                '通过命名插槽接入业务自定义内容。',
                true
            )
        ]
    },
    {
        groupName: 'CMS 内容',
        groupNameEn: 'CMS Content',
        icon: 'C',
        list: [
            item(
                '/pages/componentsB/images/index',
                'Images 图片展示',
                'Images',
                '按装修数据展示单图或多图内容。',
                true
            ),
            item(
                '/pages/componentsB/pictureAds/index',
                'PictureAds 轮播广告',
                'PictureAds',
                '焦点广告轮播，支持间距、圆角与间隔。',
                true
            ),
            item(
                '/pages/componentsB/magicCube/index',
                'MagicCube 魔方布局',
                'MagicCube',
                '可配置宫格组合营销图片和入口。',
                true
            ),
            item('/pages/componentsB/videos/index', 'Videos 视频', 'Videos', '在装修页面中承载视频播放内容。', true),
            item(
                '/pages/componentsB/cmsRichText/index',
                'RichText 富文本区块',
                'RichTextBlock',
                '渲染后台编辑的图文和格式化内容。',
                true
            ),
            item(
                '/pages/componentsB/richText/index',
                'RichText 富文本',
                'RichText',
                '完整 HTML 富文本解析与跨端渲染。',
                true
            ),
            item('/pages/componentsB/notice/index', 'Notice 公告', 'Notice', '在装修页面中滚动展示业务公告。', true),
            item(
                '/pages/componentsB/auxiliarySegmentation/index',
                'AuxiliarySegmentation 辅助分割',
                'AuxiliarySegmentation',
                '在装修区块之间提供留白或分隔线。',
                true
            )
        ]
    },
    {
        groupName: 'CMS 导航互动',
        groupNameEn: 'CMS Interaction',
        icon: 'N',
        list: [
            item(
                '/pages/componentsB/graphicNavigation/index',
                'GraphicNavigation 图文导航',
                'GraphicNavigation',
                '图标与文字组合的快捷导航入口。',
                true
            ),
            item(
                '/pages/componentsB/commoditySearch/index',
                'CommoditySearch 商品搜索',
                'CommoditySearch',
                '商城装修页面中的商品搜索入口。',
                true
            ),
            item(
                '/pages/componentsB/floatingBubble/index',
                'FloatingBubble 悬浮气泡',
                'FloatingBubble',
                '始终可见的营销或客服入口。',
                true
            ),
            item(
                '/pages/componentsB/pagePopup/index',
                'PagePopup 页面弹窗',
                'PagePopup',
                '根据业务场景展示营销弹窗。',
                true
            ),
            item(
                '/pages/componentsB/jumpApplet/index',
                'JumpApplet 小程序跳转',
                'JumpApplet',
                '通过按钮触发目标小程序跳转。',
                true
            ),
            item('/pages/componentsB/follow/index', 'Follow 关注', 'Follow', '引导用户关注公众号或品牌账号。', true)
        ]
    },
    {
        groupName: 'CMS 商品',
        groupNameEn: 'CMS Commerce',
        icon: '¥',
        list: [
            item(
                '/pages/componentsB/goodsList/index',
                'GoodsList 商品列表',
                'GoodsList',
                '展示商品网格、价格与业务状态。',
                true
            ),
            item(
                '/pages/componentsB/activityList/index',
                'ActivityList 活动列表',
                'ActivityList',
                '展示并选择活动或拍卖场次。',
                true
            ),
            item(
                '/pages/componentsB/filterSorts/index',
                'FilterSorts 筛选排序',
                'FilterSorts',
                '商品排序与多条件筛选入口。',
                true
            ),
            item(
                '/pages/componentsB/listSwitching/index',
                'ListSwitching 列表切换',
                'ListSwitching',
                '在列表和宫格商品布局之间切换。',
                true
            ),
            item('/pages/componentsB/coupon/index', 'Coupon 优惠券', 'Coupon', '展示优惠券状态并提供领取入口。', true)
        ]
    }
];

export default componentGroups;
