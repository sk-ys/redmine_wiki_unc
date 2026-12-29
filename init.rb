require 'redmine'
require_dependency File.expand_path('../lib/redmine_wiki_unc_hooks', __FILE__)
require_dependency File.expand_path('../lib/redmine_wiki_unc/unc_helper.rb', __FILE__)
require_dependency File.expand_path('../lib/redmine_wiki_unc/field_format.rb', __FILE__)

Redmine::Plugin.register :redmine_wiki_unc_extended do
  name 'Redmine Wiki UNC Extended plugin'
  author 'Takashi Oguma (original), sk-ys'
  author_url 'https://github.com/bearmini'
  # url 'https://github.com/bearmini/redmine_wiki_unc'  # Original plugin URL
  url 'https://github.com/sk-ys/redmine_wiki_unc_extended'
  description 'This is a plugin for macro of Redmine Wiki'
  version '0.1.1'
  settings default: {
    display_full_unc_path_for_email: '1',
    display_copy_link_button: '1',
  },
  partial: 'settings/wiki_unc_settings'

  Redmine::WikiFormatting::Macros.register do
    desc <<DESC
Makes a link to UNC path.
How to use:
1) without a label: {{unc(\\\\server\\path\\to\\file)}}
2) with a label:    {{unc(\\\\server\\path\\to\\file, My Secret Document)}}
DESC

    macro :unc do |obj, args|
      h = RedmineWikiUnc::UncHelper.new
      h.get_tag(args)
    end
  end
end
