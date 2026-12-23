$(document).ready(function () {
    'use strict';

    var $form = $('#applicationForm');
    var $formSection = $('#formSection');
    var $submissionResult = $('#submissionResult');
    var $formAlert = $('#formAlert');
    var $submitBtn = $('#submitBtn');

    /* ------------------------------------------------------------------
       Utility Helpers
       ------------------------------------------------------------------ */
    function setHidden($el, isHidden) {
        if (isHidden) {
            $el.prop('hidden', true).hide();
        } else {
            $el.prop('hidden', false).show();
        }
    }

    function calculateAge(dobString) {
        if (!dobString) {
            return null;
        }
        var match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(dobString);
        if (!match) {
            return null;
        }
        var day = parseInt(match[1], 10);
        var month = parseInt(match[2], 10);
        var year = parseInt(match[3], 10);

        if (month < 1 || month > 12 || day < 1 || day > 31) {
            return null;
        }

        var birthDate = new Date(year, month - 1, day);
        if (
            birthDate.getFullYear() !== year ||
            birthDate.getMonth() !== month - 1 ||
            birthDate.getDate() !== day
        ) {
            return null;
        }

        var today = new Date();
        today.setHours(0, 0, 0, 0);
        if (birthDate > today) {
            return null;
        }

        var age = today.getFullYear() - year;
        var monthDiff = today.getMonth() - (month - 1);
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < day)) {
            age--;
        }
        return age;
    }

    function setFieldState(fieldId, errorMsg) {
        var $field = $('#' + fieldId);
        var $error = $('#' + fieldId + 'Error');

        if (errorMsg) {
            $field.removeClass('is-valid').addClass('is-invalid');
            $error.text(errorMsg);
            return false;
        }

        $field.removeClass('is-invalid');
        if ($field.val() && String($field.val()).trim() !== '') {
            $field.addClass('is-valid');
        } else {
            $field.removeClass('is-valid');
        }
        $error.text('');
        return true;
    }

    function setGroupError(errorId, errorMsg) {
        $('#' + errorId).text(errorMsg || '');
        return !errorMsg;
    }

    /* ------------------------------------------------------------------
       Validation Rules (Table-driven for text/select/textarea fields)
       ------------------------------------------------------------------ */
    var nameRegex = /^[A-Za-z][A-Za-z\s'.-]*$/;
    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var phoneRegex = /^\d{10}$/;
    var pincodeRegex = /^\d{6}$/;

    function isPermanentRequired() {
        return !$('#sameAddress').is(':checked');
    }

    var fieldRules = {
        firstName: function (val) {
            if (!val) return 'First name is required.';
            if (val.length < 2) return 'Enter at least 2 characters.';
            if (!nameRegex.test(val)) return 'Use letters, spaces, hyphens, or apostrophes only.';
            return '';
        },
        lastName: function (val) {
            if (!val) return 'Last name is required.';
            if (!nameRegex.test(val)) return 'Use letters, spaces, hyphens, or apostrophes only.';
            return '';
        },
        dob: function (val) {
            if (!val) return 'Date of birth is required.';
            if (!/^\d{2}-\d{2}-\d{4}$/.test(val)) return 'Use DD-MM-YYYY format (e.g., 14-08-2005).';
            var age = calculateAge(val);
            if (age === null) return 'Enter a valid past calendar date in DD-MM-YYYY format.';
            if (age < 15 || age > 80) return 'Applicant age must be between 15 and 80 years.';
            return '';
        },
        nationality: function (val) {
            return val ? '' : 'Please select your nationality.';
        },
        category: function (val) {
            return val ? '' : 'Please select your admission category.';
        },
        email: function (val) {
            if (!val) return 'Email address is required.';
            if (!emailRegex.test(val)) return 'Enter a valid email address (e.g., name@domain.com).';
            return '';
        },
        phone: function (val) {
            if (!val) return 'Mobile number is required.';
            if (!phoneRegex.test(val)) return 'Enter a valid 10-digit mobile number.';
            return '';
        },
        resAddress: function (val) {
            if (!val) return 'Residential address is required.';
            if (val.length < 5) return 'Please provide a complete street address.';
            return '';
        },
        resCity: function (val) {
            if (!val) return 'City is required.';
            if (val.length < 2) return 'Enter a valid city name.';
            return '';
        },
        resState: function (val) {
            if (!val) return 'State is required.';
            if (val.length < 2) return 'Enter a valid state name.';
            return '';
        },
        resPincode: function (val) {
            if (!val) return 'PIN code is required.';
            if (!pincodeRegex.test(val)) return 'Enter a valid 6-digit PIN code.';
            return '';
        },
        permAddress: function (val) {
            if (!isPermanentRequired()) return '';
            if (!val) return 'Permanent address is required.';
            if (val.length < 5) return 'Please provide a complete permanent address.';
            return '';
        },
        permCity: function (val) {
            if (!isPermanentRequired()) return '';
            if (!val) return 'Permanent city is required.';
            return val.length < 2 ? 'Enter a valid city name.' : '';
        },
        permState: function (val) {
            if (!isPermanentRequired()) return '';
            if (!val) return 'Permanent state is required.';
            return val.length < 2 ? 'Enter a valid state name.' : '';
        },
        permPincode: function (val) {
            if (!isPermanentRequired()) return '';
            if (!val) return 'Permanent PIN code is required.';
            return !pincodeRegex.test(val) ? 'Enter a valid 6-digit PIN code.' : '';
        }
    };

    function validateField(fieldId) {
        var rule = fieldRules[fieldId];
        if (!rule) return true;
        var val = $.trim($('#' + fieldId).val() || '');
        var errorMsg = rule(val);
        return setFieldState(fieldId, errorMsg);
    }

    function validateGender() {
        var $checked = $('input[name="gender"]:checked');
        var val = $checked.length === 1 ? $checked.val() : '';
        var valid = val === 'Male' || val === 'Female';
        return setGroupError('genderError', valid ? '' : 'Please tick Male or Female.');
    }

    function validateDeclaration() {
        var checked = $('#declaration').is(':checked');
        return setGroupError('declarationError', checked ? '' : 'You must accept the declaration to submit.');
    }

    function validateAllFields() {
        var isValid = true;
        $.each(fieldRules, function (fieldId) {
            if (!validateField(fieldId)) {
                isValid = false;
            }
        });

        if (!validateGender()) isValid = false;
        if (!validateDeclaration()) isValid = false;

        return isValid;
    }

    /* ------------------------------------------------------------------
       Live Pre-Submission Checklist
       ------------------------------------------------------------------ */
    function isFieldValid(fieldId) {
        var val = $.trim($('#' + fieldId).val() || '');
        return val.length > 0 && !fieldRules[fieldId](val);
    }

    function updateChecklist() {
        var contactValid =
            isFieldValid('email') &&
            isFieldValid('phone') &&
            isFieldValid('resAddress') &&
            isFieldValid('resCity') &&
            isFieldValid('resState') &&
            isFieldValid('resPincode') &&
            (!isPermanentRequired() || (
                isFieldValid('permAddress') &&
                isFieldValid('permCity') &&
                isFieldValid('permState') &&
                isFieldValid('permPincode')
            ));

        var genderChecked = $('input[name="gender"]:checked');
        var genderValid = genderChecked.length === 1 &&
            (genderChecked.val() === 'Male' || genderChecked.val() === 'Female');

        var checklistStates = {
            chkName: isFieldValid('firstName') && isFieldValid('lastName'),
            chkDob: isFieldValid('dob'),
            chkGender: genderValid,
            chkContact: contactValid,
            chkDeclaration: $('#declaration').is(':checked')
        };

        var doneCount = 0;
        var totalCount = 0;
        $.each(checklistStates, function (id, ok) {
            totalCount++;
            if (ok) doneCount++;
            $('#' + id).toggleClass('is-checked', ok);
        });

        $('#checklistSummary').text(doneCount + ' of ' + totalCount + ' completed');
    }

    /* ------------------------------------------------------------------
       Interactive UI Event Handlers (jQuery)
       ------------------------------------------------------------------ */
    // Enforce numeric-only typing helper for phone and pincodes (runs before validation)
    $('#phone, #resPincode, #permPincode').on('input', function () {
        var cleaned = $(this).val().replace(/\D/g, '');
        if ($(this).val() !== cleaned) {
            $(this).val(cleaned);
        }
    });

    // DOB auto-hyphen formatting (DD-MM-YYYY) + Dynamic Age badge (runs before validation)
    $('#dob').on('input change', function (e) {
        if (e.type === 'input') {
            var digits = $(this).val().replace(/\D/g, '').slice(0, 8);
            var formatted = digits;
            if (digits.length > 4) {
                formatted = digits.slice(0, 2) + '-' + digits.slice(2, 4) + '-' + digits.slice(4);
            } else if (digits.length > 2) {
                formatted = digits.slice(0, 2) + '-' + digits.slice(2);
            }
            if ($(this).val() !== formatted) {
                $(this).val(formatted);
            }
        }

        var age = calculateAge($(this).val());
        var $ageDisplay = $('#ageDisplay');
        if (age !== null && age >= 0 && age <= 120) {
            $ageDisplay.text('Age: ' + age + ' yrs');
            setHidden($ageDisplay, false);
        } else {
            $ageDisplay.text('');
            setHidden($ageDisplay, true);
        }
    });

    // Inline validation on blur/input/change
    $.each(fieldRules, function (fieldId) {
        $('#' + fieldId).on('blur change input', function () {
            validateField(fieldId);
            updateChecklist();
        });
    });

    // Same-as-residential toggle using jQuery slide animations
    $('#sameAddress').on('change', function () {
        var same = $(this).is(':checked');
        var $permGroup = $('#permanentAddressGroup');
        if (same) {
            $permGroup.stop(true, true).slideUp(220);
            $.each(['permAddress', 'permCity', 'permState', 'permPincode'], function (_, id) {
                $('#' + id).removeClass('is-invalid is-valid');
                $('#' + id + 'Error').text('');
            });
        } else {
            $permGroup.stop(true, true).slideDown(220);
        }
        updateChecklist();
    });

    // Gender mutually exclusive tick boxes (Male / Female only)
    $('input[name="gender"]').on('change', function () {
        if ($(this).is(':checked')) {
            $('input[name="gender"]').not(this).prop('checked', false);
        }
        validateGender();
        updateChecklist();
    });

    $('#declaration').on('change', function () {
        validateDeclaration();
        updateChecklist();
    });

    // Reset handler
    $form.on('reset', function () {
        setTimeout(function () {
            $form.find('.is-invalid, .is-valid').removeClass('is-invalid is-valid');
            $form.find('.error-text').text('');
            setHidden($formAlert, true);
            setHidden($('#ageDisplay'), true);
            $('#permanentAddressGroup').hide();
            updateChecklist();
        }, 0);
    });

    // Sample Data Filler for rapid demo/testing
    $('#fillSampleBtn').on('click', function () {
        $('#firstName').val('Aarav');
        $('#lastName').val('Sharma');
        $('#dob').val('14-08-2005').trigger('change');
        $('#nationality').val('Indian');
        $('input[name="gender"]').prop('checked', false);
        $('input[name="gender"][value="Male"]').prop('checked', true).trigger('change');
        $('#category').val('General');

        $('#email').val('aarav.sharma@example.com');
        $('#phone').val('9876543210');
        $('#resAddress').val('42, 4th Cross, Basavanagudi');
        $('#resCity').val('Bengaluru');
        $('#resState').val('Karnataka');
        $('#resPincode').val('560004');
        $('#sameAddress').prop('checked', true).trigger('change');

        $('#declaration').prop('checked', true).trigger('change');

        validateAllFields();
        updateChecklist();
        setHidden($formAlert, true);
    });

    /* ------------------------------------------------------------------
       Render Formatted Result Sheet from PHP Response
       ------------------------------------------------------------------ */
    function renderReceipt(app) {
        $('#resAppId').text(app.applicationId);
        $('#resTimestamp').text(app.submittedAt);

        var fullName = app.firstName + ' ' + app.lastName;
        var initials = (app.firstName.charAt(0) + app.lastName.charAt(0)).toUpperCase();
        $('#resFullName').text(fullName);
        $('#resEmailLine').text(app.email);
        $('#resCategoryBadge').text(app.nationality + ' • ' + app.category);
        $('#resInitials').text(initials);

        $('#resDob').text(app.dobFormatted || app.dob);
        $('#resAge').text(app.age + ' years');
        $('#resGender').text(app.gender);
        $('#resNationality').text(app.nationality);
        $('#resCategory').text(app.category);

        $('#resEmail').text(app.email);
        $('#resPhone').text(app.phone);
        $('#resResidential').text(app.residentialFull);
        $('#resPermanent').text(app.sameAddress ? 'Same as Residential Address' : app.permanentFull);

        setHidden($formAlert, true);
        $formSection.slideUp(250, function () {
            $submissionResult.prop('hidden', false).hide().fadeIn(350);
            $('html, body').animate({ scrollTop: 0 }, 300);
        });
    }

    /* ------------------------------------------------------------------
       Form Submission via jQuery AJAX to api/submit.php
       ------------------------------------------------------------------ */
    function setSubmitting(isSubmitting) {
        $submitBtn.prop('disabled', isSubmitting);
        $submitBtn.find('.btn-label').text(isSubmitting ? 'Submitting...' : 'Submit Application');
        setHidden($submitBtn.find('.btn-spinner'), !isSubmitting);
    }

    $form.on('submit', function (e) {
        e.preventDefault();
        setHidden($formAlert, true);

        if (!validateAllFields()) {
            $formAlert.text('Please fix the highlighted errors below before submitting your application.');
            setHidden($formAlert, false);

            var $firstErr = $form.find('.is-invalid, .error-text:not(:empty)').first();
            if ($firstErr.length) {
                $('html, body').animate({ scrollTop: Math.max(0, $firstErr.offset().top - 100) }, 300);
            }
            return;
        }

        var serializedData = $(this).serialize();
        setSubmitting(true);

        $.ajax({
            url: $form.attr('action'),
            type: 'POST',
            data: serializedData,
            dataType: 'json',
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
                'Accept': 'application/json'
            },
            success: function (response) {
                if (response && response.status === 'success' && response.application) {
                    renderReceipt(response.application);
                } else {
                    $formAlert.text((response && response.message) || 'Unexpected response from server.');
                    setHidden($formAlert, false);
                }
            },
            error: function (xhr) {
                var json = xhr.responseJSON;
                if (xhr.status === 422 && json && json.errors) {
                    $.each(json.errors, function (fieldKey, msg) {
                        if (fieldRules[fieldKey]) {
                            setFieldState(fieldKey, msg);
                        } else {
                            setGroupError(fieldKey + 'Error', msg);
                        }
                    });
                    $formAlert.text(json.message || 'Server validation failed. Please check your entries.');
                } else if (window.location.protocol === 'file:' || (xhr.responseText && xhr.responseText.indexOf('<?php') !== -1)) {
                    $formAlert.text('PHP backend is not running. Start a PHP server (e.g., "php -S localhost:8000" or XAMPP) or open the hosted cloud URL.');
                } else {
                    $formAlert.text('Could not submit the application (HTTP ' + (xhr.status || 'Network Error') + '). Ensure PHP is running on the server.');
                }
                setHidden($formAlert, false);
                $('html, body').animate({ scrollTop: 0 }, 250);
            },
            complete: function () {
                setSubmitting(false);
            }
        });
    });

    /* ------------------------------------------------------------------
       Result View Controls (Print & New Application)
       ------------------------------------------------------------------ */
    $('#printBtn').on('click', function () {
        window.print();
    });

    $('#newAppBtn').on('click', function () {
        $form[0].reset();
        $submissionResult.fadeOut(220, function () {
            $submissionResult.prop('hidden', true);
            $formSection.slideDown(250);
            $('html, body').animate({ scrollTop: 0 }, 300);
        });
    });

    // Initialize checklist on load
    updateChecklist();
});
