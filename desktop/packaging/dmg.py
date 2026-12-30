import os
format = 'UDZO'
filesystem = 'HFS+'
files = [os.path.abspath('dist/Snipkit-darwin-universal/Snipkit.app')]
symlinks = {'Applications':'/Applications'}
icon = os.path.abspath('icons/Snipkit.icns')
background = os.path.abspath('dmg.png')
icon_locations = {'Snipkit.app': (188,222), 'Applications': (532,222)}
window_rect = ((170,150),(720,436))
icon_size=114
text_size=14
show_status_bar=False
show_toolbar=False
show_pathbar=False
show_sidebar=False
show_icon_preview=False
default_view='icon-view'
