add_action('wp_enqueue_scripts', function () {
    if (!is_page(array('data', 'remittance-cost-calculator', 'nigeria-licensed-fintech-directory'))) return;
    $b = 'https://cdn.jsdelivr.net/gh/fintechtelex/fintechtelex-news@67bef28/data-center/';
    wp_enqueue_style('ft-datacenter', $b . 'pages/style.css', array(), null);
    $m = null;
    if (is_page('remittance-cost-calculator')) $m = array('FT_RPW', 'data/remittance-africa-2025q3.json', 'pages/calc.js');
    if (is_page('nigeria-licensed-fintech-directory')) $m = array('FT_DIR', 'data/nigeria-licensed-fintechs.json', 'pages/dir.js');
    if (!$m) return;
    wp_register_script('ft-datacenter-loader', false, array(), null, true);
    wp_enqueue_script('ft-datacenter-loader');
    $js = 'fetch(' . wp_json_encode($b . $m[1]) . ').then(function(r){return r.json()}).then(function(d){window.' . $m[0] . '=d;var s=document.createElement("script");s.src=' . wp_json_encode($b . $m[2]) . ';document.body.appendChild(s);});';
    wp_add_inline_script('ft-datacenter-loader', $js);
});
