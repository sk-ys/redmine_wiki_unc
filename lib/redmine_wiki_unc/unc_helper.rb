module RedmineWikiUnc
  class UncHelper
    MARKDOWN_LINK_REGEX = /^\[([^\]]+)\]\((.+)\)$/
    TEXTILE_LINK_REGEX = /^"([^"]+)":(.+)$/

    def initialize
      @head = /^\\\\/
    end

    def is_unc?(str)
      (str =~ @head) != nil
    end

    def unc_to_file_proto(str)
      return "" if !is_unc?(str)
      str.gsub(@head, "file://").gsub(/\\/, "/")
    end

    def is_http?(str)
      (str =~ /^http(s)?:\/\//) != nil
    end

    def is_markdown_link?(str)
      # example: [Redmine web site](https://www.redmine.org)
      MARKDOWN_LINK_REGEX.match?(str)
    end

    def parse_markdown_link(str)
      match = str.match(MARKDOWN_LINK_REGEX)
      return match[2], match[1] if match
      return nil, nil
    end

    def is_textile_link?(str)
      # example: "Redmine web site":https://www.redmine.org
      TEXTILE_LINK_REGEX.match?(str)
    end

    def parse_textile_link(str)
      match = str.match(TEXTILE_LINK_REGEX)
      return match[2], match[1] if match
      return nil, nil
    end

    def trim(str)
      return str.strip unless str == nil
      return nil
    end

    def parse_args(args)
      if args.empty?
        return nil, nil
      end
      
      if is_unc?(args[0])
        url = unc_to_file_proto(trim(args[0]))
        label = trim(args[1]) || url
        return url, label
      end

      if is_http?(args[0])
        url = trim(args[0])
        label = trim(args[1]) || url
        return url, label
      end

      if is_markdown_link?(args[0])
        url, label = parse_markdown_link(trim(args[0]))
        label = trim(args[1]) || label || url
        return url, label
      end

      if is_textile_link?(args[0])
        url, label = parse_textile_link(trim(args[0]))
        label = trim(args[1]) || label || url
        return url, label
      end

      return nil, nil
    end

    def copy_icon_svg_tag
      ApplicationController.helpers.sprite_icon('copy', icon_only: true, size: 12)
    end

    def get_tag(args)
      return "(No parameters are specified. A UNC path is needed at least.)" if args.empty?
      url, label = parse_args(args)
      display_full_unc_path_for_email = Setting.plugin_redmine_wiki_unc_extended[:display_full_unc_path_for_email] == '1'
      display_copy_link_button = Setting.plugin_redmine_wiki_unc_extended[:display_copy_link_button] != '0'
      is_unc = is_unc?(args[0])
      unc = trim(args[0]) if is_unc

      html = ""
      html += "<span class='path_unc_outer'>"
      html += "<a class='path_unc' href='#{url}' target='_blank'"
      html += " style='display:none; /* for email */'" if display_full_unc_path_for_email && is_unc
      html += ">#{label}</a>"

      if is_unc
        html += "<span class='full_unc_path_for_email'>\"#{unc}\"</span>" if display_full_unc_path_for_email
        # Note: Use button tag instead of a tag to prevent an error with the Redmine Lightbox 2 plugin.
        if display_copy_link_button
          html += "<button class='path_unc icon-only icon icon-copy'" \
              " data-clipboard-text='#{unc}'" \
              " title='#{I18n.t('wiki_unc_extended.message_copy_path')}'" \
              " onclick='WikiUnc.fn.copyTextToClipboard(this, arguments[0])'" \
              " onmouseleave='$(this).attr({title: \"#{I18n.t('wiki_unc_extended.message_copy_path')}\"})'>" \
              "#{copy_icon_svg_tag}</button>"
        end
        html += "</span>"
      end
      return html.html_safe
    end
  end
end
