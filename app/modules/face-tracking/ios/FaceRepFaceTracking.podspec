Pod::Spec.new do |s|
  s.name           = 'FaceRepFaceTracking'
  s.version        = '1.0.0'
  s.summary        = 'Apple face tracking (ARKit) for the FaceRep workout mirror and face scan'
  s.description    = 'Shows the front camera and reads face movements on the iPhone. It saves the face scan progress photos the user turns on and the AI rating photo the app sends after consent and then deletes.'
  s.author         = ''
  s.homepage       = 'https://docs.expo.dev/modules/'
  s.platforms      = { :ios => '16.4' }
  s.source         = { git: '' }
  s.static_framework = true
  s.swift_version  = '5.9'

  s.dependency 'ExpoModulesCore'
  s.frameworks = 'ARKit', 'ImageIO', 'SceneKit', 'Vision'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
  }

  s.source_files = "**/*.{h,m,mm,swift}"
end
