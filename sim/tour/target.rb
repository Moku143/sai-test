# adds the test target of the languages to a copy of the project (this machine only)
require 'xcodeproj'
p = Xcodeproj::Project.open(ARGV[0]); app = p.targets.find { |t| t.name == 'App' }
t = p.new_target(:unit_test_bundle, 'TonguesTests', :ios, '15.0'); t.add_dependency(app)
g = p.main_group.new_group('TonguesTests', ARGV[1])
t.add_file_references([g.new_file('TonguesTests.swift')]); t.add_resources(%w[tour.js scen.js tongues.txt lock.json].map { |f| g.new_file(f) })
t.build_configurations.each { |c| c.build_settings.merge!('PRODUCT_NAME' => '$(TARGET_NAME)', 'TEST_HOST' => '$(BUILT_PRODUCTS_DIR)/App.app/App', 'BUNDLE_LOADER' => '$(TEST_HOST)', 'PRODUCT_BUNDLE_IDENTIFIER' => 'app.readwood.ios.tongues', 'GENERATE_INFOPLIST_FILE' => 'YES', 'SWIFT_VERSION' => '5.0', 'IPHONEOS_DEPLOYMENT_TARGET' => '16.4', 'OTHER_LDFLAGS' => ['$(inherited)', '-Wl,-weak-lswiftWebKit'], 'LD_RUNPATH_SEARCH_PATHS' => '$(inherited) @executable_path/Frameworks @loader_path/Frameworks') }
p.save
s = Xcodeproj::XCScheme.new; s.add_build_target(app); s.add_test_target(t); s.set_launch_target(app); s.save_as(ARGV[0], 'Tongues', true)
