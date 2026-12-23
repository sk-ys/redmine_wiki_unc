module RedmineWikiUnc
  class FieldFormat < Redmine::FieldFormat::LinkFormat
    add 'path_unc'

    def formatted_value(view, custom_field, value, customized = nil, html = false)
      if value.present?
        h = RedmineWikiUnc::UncHelper.new
        begin
          if h.is_unc?(value)
            h.get_tag([value, File.basename(value)])
          else
            h.get_tag([value])
          end
        rescue
          value
        end
      end
    end

  end
end
  